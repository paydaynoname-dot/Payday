"""Build an unsigned development IPA with Clang + LLD on a Linux runner.

This path uses only the ABI declarations used by iOS/main.m. The system
frameworks themselves are supplied by iOS. Prefer the Xcode workflow when
changing any Cocoa API use. No Apple SDK or signing materials are bundled.
"""
import os
import plistlib
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
frameworks = {
    'libSystem': ['dyld_stub_binder', '___stack_chk_fail', '___stack_chk_guard', '_memcpy', '_memset'],
    'libobjc': ['_OBJC_METACLASS_$_NSObject', '__objc_empty_cache', '_objc_alloc',
                '_objc_alloc_init', '_objc_autoreleasePoolPop', '_objc_autoreleasePoolPush',
                '_objc_msgSend', '_objc_release', '_objc_retain', '_objc_retainAutoreleasedReturnValue',
                '_objc_storeStrong', '_objc_unsafeClaimAutoreleasedReturnValue',
                '_objc_autoreleaseReturnValue', '_objc_retainAutoreleaseReturnValue'],
    'UIKit': ['_OBJC_CLASS_$_UIColor', '_OBJC_CLASS_$_UIResponder', '_OBJC_CLASS_$_UIViewController',
              '_OBJC_CLASS_$_UIWindow', '_OBJC_CLASS_$_UIWindowScene', '_OBJC_METACLASS_$_UIResponder',
              '_OBJC_METACLASS_$_UIViewController', '_UIApplicationMain'],
    'Foundation': ['_NSStringFromClass', '_OBJC_CLASS_$_NSBundle'],
    'WebKit': ['_OBJC_CLASS_$_WKWebView', '_OBJC_CLASS_$_WKWebViewConfiguration'],
    'CoreFoundation': ['___CFConstantStringClassReference'],
}

def imports(tmp):
    files = []
    for lib, symbols in frameworks.items():
        path = {'libSystem': '/usr/lib/libSystem.B.dylib', 'libobjc': '/usr/lib/libobjc.A.dylib'}.get(
            lib, f'/System/Library/Frameworks/{lib}.framework/{lib}')
        spec = tmp / (lib + '.tbd')
        spec.write_text(f"""--- !tapi-tbd
tbd-version: 4
targets: [ arm64-ios ]
install-name: '{path}'
current-version: 1
exports:
  - targets: [ arm64-ios ]
    symbols: [ {', '.join(symbols)} ]
...
""")
        files.append(spec)
    return files

def build(tmp):
    app = tmp / 'Payload/Nightfall.app'
    app.mkdir(parents=True)
    shutil.copytree('Web', app / 'Web')
    for source in Path('iOS').iterdir():
        if source.suffix in ('.png', '.plist'):
            shutil.copy2(source, app / source.name)
    settings = plistlib.loads((app / 'Info.plist').read_bytes())
    binary = app / settings['CFBundleExecutable']
    obj = tmp / 'app.o'
    subprocess.run([os.getenv('CLANG','clang'), '-target', 'arm64-apple-ios15.0',
                    '-Iportable/ABI', '-fobjc-arc', '-Os', '-c', 'iOS/main.m', '-o', obj], check=True)
    subprocess.run([os.getenv('LD64','ld64.lld'), '-arch', 'arm64', '-platform_version',
                    'ios', '15.0', '18.0', '-dead_strip', '-no_adhoc_codesign', '-o', binary,
                    obj, *imports(tmp)], check=True)
    header = struct.unpack_from('<IIII',binary.read_bytes())
    assert header[0] == 0xfeedfacf and header[1] == 0x100000c and header[3] == 2
    binary.chmod(0o755)
    result = ROOT / 'out/Nightfall.ipa'
    result.parent.mkdir(exist_ok=True)
    with ZipFile(result,'w',ZIP_DEFLATED) as ipa:
        for f in sorted(app.rglob('*')):
            if f.is_file():
                ipa.write(f, f.relative_to(tmp))
    with ZipFile(result) as ipa:
        assert ipa.testzip() is None
    print('Unsigned arm64 iOS package:',result,result.stat().st_size)

if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        build(Path(tmp))
