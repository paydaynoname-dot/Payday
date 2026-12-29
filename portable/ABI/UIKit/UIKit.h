typedef _Bool BOOL;
typedef unsigned long UIRectEdge, UIInterfaceOrientationMask;
typedef struct {struct {double x,y;} origin; struct {double width,height;} size;} CGRect;
static const CGRect CGRectZero={0};
enum {YES=1,NO=0,UIRectEdgeAll=~0UL,UIInterfaceOrientationMaskLandscape=24,UIScrollViewContentInsetAdjustmentNever=2};
#define nil ((id)0)
@protocol UIApplicationDelegate @end
@protocol UIWindowSceneDelegate @end
__attribute__((objc_root_class))
@interface NSObject
+(instancetype)alloc;
+(instancetype)new;
+(Class)class;
-(instancetype)init;
-(BOOL)isKindOfClass:(Class)c;
@end
@interface NSString:NSObject @end
@interface NSURL:NSObject
@property (readonly) NSURL *URLByDeletingLastPathComponent;
@end
@interface NSBundle:NSObject
+(NSBundle*)mainBundle;
-(NSURL*)URLForResource:(NSString*)resource withExtension:(NSString*)extension subdirectory:(NSString*)dir;
@end
@interface UIColor:NSObject
+(UIColor*)blackColor;
@end
@interface UIResponder:NSObject @end
@interface UIView:UIResponder
@property BOOL opaque;
@property BOOL multipleTouchEnabled;
@property (strong) UIColor *backgroundColor;
@end
@interface UIScrollView:UIView
@property BOOL scrollEnabled;
@property BOOL bounces;
@property long contentInsetAdjustmentBehavior;
@end
@interface UIViewController:UIResponder
@property (strong) UIView *view;
@end
@interface UIScene:UIResponder @end
@interface UISceneSession:NSObject @end
@interface UISceneConnectionOptions:NSObject @end
@interface UIWindowScene:UIScene @end
@interface UIWindow:UIView
-(instancetype)initWithWindowScene:(UIWindowScene*)s;
@property (strong) UIViewController *rootViewController;
-(void)makeKeyAndVisible;
@end
int UIApplicationMain(int,char**,NSString*,NSString*);
NSString *NSStringFromClass(Class c);
