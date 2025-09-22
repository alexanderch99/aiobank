function testWebP(callback) {
    var webP = new Image();
    webP.onload = webP.onerror = function() {
        callback(webP.height == 2);
    };
    webP.src = "data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA";
}

testWebP(function(support) {
    if(support == true) {
        document.querySelector("body").classList.add("webp");
    } else {
        document.querySelector("body").classList.add("no-webp");
    }
});

function cd(callback, ms = 300) {
    let timer;
    return (...args) => {
        if(!timer) {
            callback.apply(this, args);
            timer = setTimeout(() => {
                timer = false;
            }, ms);
        }
    }
}

initCSpoiler("cspoiler__toggle", "cspoiler__text", "height .3s ease, opacity .3s ease, padding .3s ease", 1, 1);

function initCSpoiler(classnameToggle, classnameText, transitionList, isTransition, isCloseOtherSpoilers) {
    let spoilersToggle = document.getElementsByClassName(classnameToggle);
    let openedSpoilers = document.getElementsByClassName(classnameToggle+" opened");
    function closeSpoiler(thisSpoiler, thisSpoilerText, thisSpoilerHeight, previousSpoilers) {
        thisSpoiler.classList.add("hidden");
        thisSpoiler.classList.remove("opened");
        thisSpoilerText.style.height = "0px";
        previousSpoilers.length && previousSpoilers.forEach(el => el.style.height = el.scrollHeight - thisSpoilerHeight + "px");
    }
    function openSpoiler(thisSpoiler, thisSpoilerText, thisSpoilerHeight, previousSpoilers, thisSpoilerTextPaddingTop, thisSpoilerTextPaddingBottom, isFirst) {
        thisSpoiler.classList.remove("hidden");
        thisSpoiler.classList.add("opened");
        thisSpoilerText.style.height = thisSpoilerHeight + "px";
        previousSpoilers.length && previousSpoilers.forEach(el => {
            if(isTransition && !isFirst) {
                el.style.height = thisSpoilerHeight + el.scrollHeight - thisSpoilerTextPaddingTop - thisSpoilerTextPaddingBottom + "px";
            } else {
                el.style.height = el.scrollHeight + "px";
            }
        });
    }
    function moveSpoilers(thisSpoiler, thisSpoilerText, previousSpoilers, timerForce, isFirst, thisSpoilerTextPaddingTop, thisSpoilerTextPaddingBottom) {
        let thisSpoilerHeight = thisSpoilerText.scrollHeight;
        if(thisSpoiler.classList.contains("hidden")) {
            if(!timerForce && isCloseOtherSpoilers) {
                    while(openedSpoilers.length != previousSpoilers.length && openedSpoilers.length) {
                        closeSpoiler(openedSpoilers[openedSpoilers.length-1], openedSpoilers[openedSpoilers.length-1].nextElementSibling, openedSpoilers[openedSpoilers.length-1].nextElementSibling.scrollHeight, previousSpoilers);
                    }
            }
            openSpoiler(thisSpoiler, thisSpoilerText, thisSpoilerHeight, previousSpoilers, thisSpoilerTextPaddingTop, thisSpoilerTextPaddingBottom, isFirst);
        } else {
            if(!isCloseOtherSpoilers) {
                closeSpoiler(thisSpoiler, thisSpoilerText, thisSpoilerHeight, previousSpoilers);
            }
            if(!timerForce && isCloseOtherSpoilers) {
                while(openedSpoilers.length != previousSpoilers.length && openedSpoilers.length) {
                    closeSpoiler(openedSpoilers[openedSpoilers.length-1], openedSpoilers[openedSpoilers.length-1].nextElementSibling, openedSpoilers[openedSpoilers.length-1].nextElementSibling.scrollHeight, previousSpoilers);
                }
            }
        }
    }
    function createPreviousSpoilersArr(thisSpoiler, previousSpoilers) {
        let isPreviousSpoiler = thisSpoiler.parentElement.parentElement;
        while(isPreviousSpoiler.classList.contains(classnameText)) {
            previousSpoilers.push(isPreviousSpoiler);
            isPreviousSpoiler = isPreviousSpoiler.parentElement.parentElement;
        }
    }
    spoilersToggle.length && [].slice.call(spoilersToggle).forEach(el => {
        el.classList.add("hidden");
        if(isTransition) {
            setTimeout(() => {
                el.nextElementSibling && (el.nextElementSibling.style.transition = transitionList);
            }, 10);
        }
        el.addEventListener("click", (function() {
            let thisSpoiler = el;
            let thisSpoilerText = thisSpoiler.nextElementSibling;
            if(!thisSpoiler || !thisSpoilerText) return;
            let thisSpoilerTextPaddingTop = parseInt(getComputedStyle(thisSpoilerText).paddingTop);
            let thisSpoilerTextPaddingBottom = parseInt(getComputedStyle(thisSpoilerText).paddingBottom);
            let previousSpoilers = [];
            createPreviousSpoilersArr(thisSpoiler, previousSpoilers);
            return cd(moveSpoilers.bind(null, thisSpoiler, thisSpoilerText, previousSpoilers, 0, 0, thisSpoilerTextPaddingTop, thisSpoilerTextPaddingBottom), 300);
        })());
    });
    openedSpoilers.length && [].slice.call(openedSpoilers).forEach(el => {
        let thisSpoilerTextPaddingTop = parseInt(getComputedStyle(el.nextElementSibling).paddingTop);
        let thisSpoilerTextPaddingBottom = parseInt(getComputedStyle(el.nextElementSibling).paddingBottom);
        let previousSpoilers = [];
        createPreviousSpoilersArr(el, previousSpoilers);
        moveSpoilers(el, el.nextElementSibling, previousSpoilers, 1, 1, thisSpoilerTextPaddingTop, thisSpoilerTextPaddingBottom);
    });
}