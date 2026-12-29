#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>

@interface NightView : UIViewController <WKNavigationDelegate>
@property(nonatomic, strong) WKWebView *game;
@end

@implementation NightView
- (BOOL)prefersStatusBarHidden { return YES; }
- (BOOL)prefersHomeIndicatorAutoHidden { return YES; }
- (UIRectEdge)preferredScreenEdgesDeferringSystemGestures { return UIRectEdgeAll; }
- (UIInterfaceOrientationMask)supportedInterfaceOrientations {
    return UIInterfaceOrientationMaskLandscape;
}
- (void)loadView {
    WKWebViewConfiguration *config = [[WKWebViewConfiguration alloc] init];
    config.allowsInlineMediaPlayback = YES;
    config.defaultWebpagePreferences.allowsContentJavaScript = YES;
    self.game = [[WKWebView alloc] initWithFrame:CGRectZero configuration:config];
    self.game.navigationDelegate = self;
    self.game.opaque = NO;
    self.game.backgroundColor = UIColor.blackColor;
    self.game.scrollView.scrollEnabled = NO;
    self.game.scrollView.bounces = NO;
    self.game.scrollView.contentInsetAdjustmentBehavior = UIScrollViewContentInsetAdjustmentNever;
    self.game.multipleTouchEnabled = YES;
    self.view = self.game;
    [self launchGame];
}
- (void)launchGame {
    NSURL *index = [NSBundle.mainBundle URLForResource:@"index" withExtension:@"html" subdirectory:@"Web"];
    if (index) [self.game loadFileURL:index allowingReadAccessToURL:index.URLByDeletingLastPathComponent];
}
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)webView {
    [self launchGame];
}
@end

@interface NightScene : UIResponder <UIWindowSceneDelegate>
@property(nonatomic,strong) UIWindow *window;
@end

@implementation NightScene
- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
    if (![scene isKindOfClass:UIWindowScene.class]) return;
    self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
    self.window.rootViewController = [NightView new];
    [self.window makeKeyAndVisible];
}
- (void)sceneWillResignActive:(UIScene *)scene {
    NightView *controller = (NightView *)self.window.rootViewController;
    [controller.game evaluateJavaScript:@"if (typeof pause === 'function') pause()" completionHandler:nil];
}
@end

@interface NightApp : UIResponder <UIApplicationDelegate>
@end
@implementation NightApp
@end

int main(int argc, char *argv[]) {
    @autoreleasepool {
        return UIApplicationMain(argc, argv, nil, NSStringFromClass(NightApp.class));
    }
}
