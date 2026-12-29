@protocol WKNavigationDelegate @end
@interface WKWebpagePreferences:NSObject
@property BOOL allowsContentJavaScript;
@end
@interface WKWebViewConfiguration:NSObject
@property BOOL allowsInlineMediaPlayback;
@property (strong) WKWebpagePreferences *defaultWebpagePreferences;
@end
@interface WKWebView:UIView
@property (weak) id<WKNavigationDelegate> navigationDelegate;
@property (readonly) UIScrollView *scrollView;
-(instancetype)initWithFrame:(CGRect)frame configuration:(WKWebViewConfiguration*)config;
-(id)loadFileURL:(NSURL*)url allowingReadAccessToURL:(NSURL*)baseURL;
-(void)evaluateJavaScript:(NSString*)code completionHandler:(id)callback;
@end
