const {src, dest, watch, parallel, series}      = require("gulp");

const autoprefixer                              = require("gulp-autoprefixer");
const babel                                     = require("gulp-babel");
const browserSync                               = require("browser-sync").create();
const concat                                    = require("gulp-concat");
const cssClean                                  = require("gulp-clean-css");
const del                                       = require("del");
const fileinclude                               = require("gulp-file-include");
const htmlmin                                   = require("gulp-htmlmin");
const imagemin                                  = require("gulp-imagemin");
// npm i --save-dev gulp-imagemin@7.1.0
// npm i --save-dev imagemin-mozjpeg imagemin-jpegtran imagemin-svgo imagemin-gifsicle imagemin-optipng
const media                                     = require("gulp-group-css-media-queries");
const uglify                                    = require("gulp-uglify-es").default;
const scss                                      = require("gulp-sass")(require("sass"));
const svgSprite                                 = require("gulp-svg-sprite");
const webp                                      = require("gulp-webp");
const webphtml                                  = require("gulp-webp-html");
const webpcss                                   = require("gulp-webpcss");
// npm i --save-dev webp-converter@2.2.3

function browsersync() {
    browserSync.init({
        server: {
            baseDir: "./dist"
        },
        notify: false
    });
}

function cleanDist() {
    return del(["dist/*", "!dist/.git", "!dist/readme.md"]);
}

function html() {
    return src("app/*.html")
    .pipe(fileinclude({
        prefix: "@@"
    }))
    .pipe(webphtml())
    .pipe(htmlmin({collapseWhitespace: true, removeComments: true}))
    .pipe(dest("dist"))
}

function images() {
    return src("app/images/**/*")
        .pipe(webp({
            quality: 70
        }))
        .pipe(dest("dist/images"))
        .pipe(src("app/images/**/*"))
        .pipe(imagemin([
            imagemin.gifsicle({interlaced: true}),
            imagemin.mozjpeg({quality: 75, progressive: true}),
            imagemin.optipng({optimizationLevel: 5}),
            imagemin.svgo({
                plugins: [
                    {removeViewBox: true},
                    {cleanupIDs: false}
                ]
            })
        ]))
        .pipe(dest("dist/images"))
}

function move() {
    return src([
        "app/fonts/**/*",
        "app/assets/**/*"
    ], {base: "app"})
        .pipe(dest("dist"))
        .pipe(src([
            "app/favicon/**/*",
            "app/gitfiles/**/*",
            "app/gitfiles/.gitignore"
        ]))
        .pipe(dest("dist"))
}

function scripts() {
    return src([
        "app/js/main.js"
    ])
        .pipe(concat("main.min.js"))
        .pipe(babel())
        .pipe(uglify({
            format: {
                comments: false
            }
        }))
        .pipe(dest("dist/js"))
        .pipe(browserSync.stream())
}

function sprite() {
    return src("app/icons/**/*")
        .pipe(svgSprite({
            mode: {
                stack: {
                    sprite: "../icons.svg",
                    // example: true
                }
            },
        }))
        .pipe(dest("dist/icons"))
}

function styles() {
    return src("app/scss/style.scss")
        .pipe(scss({outputStyle: "expanded"}))
        .pipe(media())
        .pipe(autoprefixer({
            overrideBrowserslist: ["last 8 versions"],
            grid: true
        }))
        .pipe(concat("style.min.css"))
        .pipe(webpcss())
        .pipe(cssClean())
        .pipe(dest("dist/css"))
        .pipe(browserSync.stream())
}

function watching() {
    watch(["app/**/*.html"], html).on("change", browserSync.reload);
    watch(["app/scss/**/*.scss"], styles);
    watch(["app/js/**/*.js", "!app/js/main.min.js"], scripts);
}

// readable start

function readable_html() {
    return src("app/*.html")
        .pipe(fileinclude({
            prefix: "@@"
        }))
        .pipe(webphtml())
        .pipe(dest("dist/readable"))
}

function readable_css() {
    return src("app/scss/style.scss")
        .pipe(scss({outputStyle: "expanded"}))
        .pipe(media())
        .pipe(autoprefixer({
            overrideBrowserslist: ["last 8 versions"],
            grid: true
        }))
        .pipe(webpcss())
        .pipe(concat("style_readable.css"))
        .pipe(dest("dist/readable"))
}

function readable_js() {
    return src([
        "app/js/main.js"
    ])
        .pipe(concat("main_readable.js"))
        .pipe(dest("dist/readable"))
}

// readable end

exports.build = series(cleanDist, html, images, move, scripts, sprite, styles);
exports.default = parallel(browsersync, watching);
exports.readable = series(readable_html, readable_css, readable_js);

// npm i, gulp build, gulp