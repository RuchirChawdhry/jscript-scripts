param([Parameter(Mandatory=$true)][string]$Name)
$ErrorActionPreference = 'Stop'
# Native receiver and positive control, used only by the integration test.
Add-Type -TypeDefinition @'
using System;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Text;
using Microsoft.Win32.SafeHandles;

public static class MailslotFixture {
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    private static extern SafeFileHandle CreateMailslot(string name, uint maxMessageSize, uint readTimeout, IntPtr security);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    private static extern SafeFileHandle CreateFile(string name, uint access, uint share, IntPtr security, uint disposition, uint flags, IntPtr template);
    [DllImport("kernel32.dll", SetLastError=true)]
    private static extern bool WriteFile(SafeFileHandle handle, byte[] buffer, uint size, out uint written, IntPtr overlapped);
    [DllImport("kernel32.dll", SetLastError=true)]
    private static extern bool ReadFile(SafeFileHandle handle, byte[] buffer, uint size, out uint read, IntPtr overlapped);

    private static string Receive(SafeFileHandle slot) {
        byte[] buffer = new byte[4096];
        uint count;
        if (!ReadFile(slot, buffer, (uint)buffer.Length, out count, IntPtr.Zero))
            throw new Win32Exception(Marshal.GetLastWin32Error());
        return Encoding.ASCII.GetString(buffer, 0, (int)count);
    }

    public static int Run(string name) {
        string path = @"\\.\mailslot\" + name;
        using (SafeFileHandle slot = CreateMailslot(path, 4096, 5000, IntPtr.Zero)) {
            if (slot.IsInvalid) throw new Win32Exception(Marshal.GetLastWin32Error());
            // Verify the receiver with a real Win32 writer before testing JScript.
            byte[] control = Encoding.ASCII.GetBytes("native-control");
            using (SafeFileHandle sender = CreateFile(path, 0x40000000, 3, IntPtr.Zero, 3, 0x80, IntPtr.Zero)) {
                if (sender.IsInvalid) throw new Win32Exception(Marshal.GetLastWin32Error());
                uint written;
                if (!WriteFile(sender, control, (uint)control.Length, out written, IntPtr.Zero))
                    throw new Win32Exception(Marshal.GetLastWin32Error());
                if (written != control.Length) throw new Exception("Partial native write");
            }
            if (Receive(slot) != "native-control") throw new Exception("Native control mismatch");
            Console.WriteLine("READY");
            Console.Out.Flush();
            try {
                Console.WriteLine(Receive(slot));
                return 0;
            } catch (Win32Exception e) {
                Console.WriteLine("READ_ERROR=" + e.NativeErrorCode);
                return 2;
            }
        }
    }
}
'@
exit ([MailslotFixture]::Run($Name))
