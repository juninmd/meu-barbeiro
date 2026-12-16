/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "402b66900e731ca748771b6fc5e7a068"
  }, {
    "url": "index.html",
    "revision": "bba71fbfd3769abdddfed3a0b3e1ed01"
  }, {
    "url": "assets/zod-CBtjeNcT.js",
    "revision": null
  }, {
    "url": "assets/x-N6HtecFd.js",
    "revision": null
  }, {
    "url": "assets/trending-up-BoP7YxSV.js",
    "revision": null
  }, {
    "url": "assets/package-open-eqMlk1Tt.js",
    "revision": null
  }, {
    "url": "assets/map-pin-ltPqShzY.js",
    "revision": null
  }, {
    "url": "assets/index-DFo_aRli.css",
    "revision": null
  }, {
    "url": "assets/index-CNbJP7b2.js",
    "revision": null
  }, {
    "url": "assets/format-BrVx52yi.js",
    "revision": null
  }, {
    "url": "assets/confetti.module-5PKC4vm3.js",
    "revision": null
  }, {
    "url": "assets/check-Cy8NBrw8.js",
    "revision": null
  }, {
    "url": "assets/badge-check-B2HS269m.js",
    "revision": null
  }, {
    "url": "assets/Stars-6TBBTmd8.js",
    "revision": null
  }, {
    "url": "assets/PublicShop-DriCdsBX.js",
    "revision": null
  }, {
    "url": "assets/PricingPage-DZ0U5NAB.js",
    "revision": null
  }, {
    "url": "assets/LegalPage-VzYAuBYM.js",
    "revision": null
  }, {
    "url": "assets/InvitationPage-MmWhg6cw.js",
    "revision": null
  }, {
    "url": "assets/EstablishmentOnboarding-iRoPwZBy.js",
    "revision": null
  }, {
    "url": "assets/DesignSystemPage-BIOJo64p.js",
    "revision": null
  }, {
    "url": "assets/ConfirmDialog-JXfZ4pMi.js",
    "revision": null
  }, {
    "url": "assets/ClientDashboard-CHgnks98.js",
    "revision": null
  }, {
    "url": "assets/Choice-DJiF_wzf.js",
    "revision": null
  }, {
    "url": "assets/Card-DoOdCbkI.js",
    "revision": null
  }, {
    "url": "assets/Calendar-BB6jk_w4.js",
    "revision": null
  }, {
    "url": "assets/BarberDashboard-L3eCQlun.js",
    "revision": null
  }, {
    "url": "assets/Badge-KmLakULz.js",
    "revision": null
  }, {
    "url": "assets/AdminDashboard-CKo9FDS0.js",
    "revision": null
  }, {
    "url": "assets/AccountPage-BSi9bl_-.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "e5b4582cb4afba7b517363f5f41c6eac"
  }, {
    "url": "favicon.svg",
    "revision": "d8ddf02de3220b4d9940d06d175d223c"
  }, {
    "url": "icon-192.png",
    "revision": "b171badb2949d077813f1298453c92a2"
  }, {
    "url": "icon-512.png",
    "revision": "d810c342ca233ed49764ff70a26d8233"
  }, {
    "url": "icon-maskable-512.png",
    "revision": "92f1f26fcc6b2ab5ff3270fd8cfdcded"
  }, {
    "url": "manifest.webmanifest",
    "revision": "f5b7d45a1e894ce1802888dedd8e97c7"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/api\//, /^\/auth\//, /^\/dev\//]
  }));

}));
