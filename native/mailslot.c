/* Native mailslot receiver and independent byte writer.
 * ANSI Win32 APIs; no COM registration or PowerShell runtime required.
 * Protocol: READY followed by one DATA <hex> line per datagram.
 */
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define MAX_MESSAGE 4096

static int fail(const char *operation) {
    DWORD error = GetLastError();
    fprintf(stderr, "%s: Win32 error %lu\n", operation, (unsigned long)error);
    return error == ERROR_SEM_TIMEOUT ? 2 : 1;
}
static int receive(const char *path, unsigned long count, unsigned long timeout, int hold) {
    HANDLE slot;
    unsigned char bytes[MAX_MESSAGE];
    DWORD received, i;
    unsigned long n;
    int result = 0;
    slot = CreateMailslotA(path, MAX_MESSAGE, (DWORD)timeout, NULL);
    if (slot == INVALID_HANDLE_VALUE) return fail("CreateMailslot");
    puts("READY");
    fflush(stdout);
    if (hold) getchar();
    for (n = 0; n < count; ++n) {
        if (!ReadFile(slot, bytes, sizeof(bytes), &received, NULL)) {
            result = fail("ReadFile");
            break;
        }
        fputs("DATA ", stdout);
        for (i = 0; i < received; ++i) printf("%02x", (unsigned int)bytes[i]);
        putchar('\n');
        fflush(stdout);
    }
    CloseHandle(slot);
    return result;
}

/* Experimental receiver: records datagram boundaries, not stream boundaries.
 * A separate native sender submits the reserved end marker after each probe.
 * The receive buffer is intentionally independent of the declared slot limit.
 */
#define CAPTURE_BUFFER (4UL * 1024UL * 1024UL)
#define SAMPLE_COUNT 12
#define SAMPLE_BYTES 128
static int capture(const char *path, DWORD max_size, DWORD timeout) {
    static const unsigned char marker[] = {0xf0,0x0d,0x52,0x65,0x74,0x72,0x6f,0x45,0x6e,0x64,0xa5,0x5a};
    struct sample { DWORD size; unsigned char bytes[SAMPLE_BYTES]; } samples[SAMPLE_COUNT];
    HANDLE slot;
    unsigned char *bytes;
    DWORD n, i, j, count = 0, total = 0, minimum = 0, maximum = 0;
    int all_a = 1, ended = 0, result = 0;
    slot = CreateMailslotA(path, max_size, timeout, NULL);
    if (slot == INVALID_HANDLE_VALUE) return fail("CreateMailslot");
    bytes = (unsigned char *)malloc(CAPTURE_BUFFER);
    if (!bytes) { CloseHandle(slot); return 1; }
    puts("READY");
    fflush(stdout);
    for (;;) {
        if (!ReadFile(slot, bytes, CAPTURE_BUFFER, &n, NULL)) {
            result = fail("ReadFile");
            break;
        }
        if (n == sizeof(marker) && memcmp(bytes, marker, sizeof(marker)) == 0) {
            ended = 1;
            break;
        }
        if (count < SAMPLE_COUNT) {
            samples[count].size = n;
            memcpy(samples[count].bytes, bytes, n < SAMPLE_BYTES ? n : SAMPLE_BYTES);
        }
        if (count == 0 || n < minimum) minimum = n;
        if (n > maximum) maximum = n;
        for (i = 0; i < n; ++i) if (bytes[i] != 'A') all_a = 0;
        ++count;
        total += n;
        if (count >= 100000 || total > 16UL * CAPTURE_BUFFER) {
            fprintf(stderr, "Capture safety limit exceeded\n");
            result = 1;
            break;
        }
    }
    printf("CAPTURE %lu %lu %lu %lu %d %d\n",
           (unsigned long)count, (unsigned long)total, (unsigned long)minimum,
           (unsigned long)maximum, all_a, ended);
    for (i = 0; i < count && i < SAMPLE_COUNT; ++i) {
        n = samples[i].size;
        printf("SAMPLE %lu ", (unsigned long)n);
        for (j = 0; j < n && j < SAMPLE_BYTES; ++j)
            printf("%02x", (unsigned int)samples[i].bytes[j]);
        putchar('\n');
    }
    free(bytes);
    CloseHandle(slot);
    return result;
}

static int nibble(char c) {
    if (c >= '0' && c <= '9') return c - '0';
    if (c >= 'a' && c <= 'f') return c - 'a' + 10;
    if (c >= 'A' && c <= 'F') return c - 'A' + 10;
    return -1;
}
static int send_bytes(const char *path, const char *hex) {
    unsigned char bytes[MAX_MESSAGE];
    size_t length = strlen(hex), i;
    int high, low, result = 0;
    HANDLE sender;
    DWORD written;
    if (!length || length % 2 || length / 2 > MAX_MESSAGE) return 1;
    for (i = 0; i < length / 2; ++i) {
        high = nibble(hex[2 * i]);
        low = nibble(hex[2 * i + 1]);
        if (high < 0 || low < 0) return 1;
        bytes[i] = (unsigned char)(high * 16 + low);
    }
    sender = CreateFileA(path, GENERIC_WRITE, FILE_SHARE_READ, NULL,
                         OPEN_EXISTING, FILE_ATTRIBUTE_NORMAL, NULL);
    if (sender == INVALID_HANDLE_VALUE) return fail("CreateFile");
    if (!WriteFile(sender, bytes, (DWORD)(length / 2), &written, NULL))
        result = fail("WriteFile");
    else if (written != (DWORD)(length / 2)) result = 1;
    CloseHandle(sender);
    return result;
}
int main(int argc, char **argv) {
    char path[128] = "\\\\.\\mailslot\\";
    size_t i, length;
    unsigned long count, timeout;
    if (argc < 3) return 1;
    length = strlen(argv[2]);
    if (length < 1 || length > 100) return 1;
    for (i = 0; i < length; ++i)
        if (!strchr("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_.-", argv[2][i]))
            return 1;
    memcpy(path + strlen(path), argv[2], length + 1);
    if (argc == 5 && (!strcmp(argv[1], "receive") || !strcmp(argv[1], "hold"))) {
        count = strtoul(argv[3], NULL, 10);
        timeout = strtoul(argv[4], NULL, 10);
        if (count < 1 || count > 100 || timeout < 1 || timeout > 60000) return 1;
        return receive(path, count, timeout, !strcmp(argv[1], "hold"));
    }
    if (argc == 5 && !strcmp(argv[1], "capture")) {
        count = strtoul(argv[3], NULL, 10);
        timeout = strtoul(argv[4], NULL, 10);
        if (count > CAPTURE_BUFFER || timeout < 1 || timeout > 60000) return 1;
        return capture(path, (DWORD)count, (DWORD)timeout);
    }
    if (argc == 4 && !strcmp(argv[1], "send")) return send_bytes(path, argv[3]);
    fprintf(stderr, "Usage: mailslot receive <name> <count> <timeoutMs> | send <name> <hex>\n");
    return 1;
}
