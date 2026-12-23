async (page) => {
  const currentUrl = page.url();
  const baseUrl = currentUrl && currentUrl !== 'about:blank'
    ? await page.evaluate(() => window.location.origin)
    : 'http://localhost:5173';
  const runTransport = currentUrl?.match(/[?&]__longmont_mobile_audit_run=([^&#]*)(?:[&#]|$)/);
  const runId = runTransport ? runTransport[1] : 'manual';
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(runId)) throw new Error('Invalid mobile audit run id.');
  const outputDir = `output/playwright/mobile-audit/${runId}`;
  const viewports = [
    { name: 'narrow-phone', width: 360, height: 740 },
    { name: 'iphone-12', width: 390, height: 844 },
    { name: 'large-phone', width: 430, height: 932 },
  ];
  const seededRoutes = [
    '/',
    '/tools',
    '/news',
    '/model-watch',
    '/timeline',
    '/maps',
    '/newsletter',
    '/countdown',
    '/leaderboard',
    '/about',
    '/poll',
    '/poll/host',
    '/poll/qr',
    '/poll/results',
    '/edition/edition-2026-06-10-ai-landscape',
  ];
  let requestedRoutes;
  const hasRouteTransport = currentUrl && currentUrl !== 'about:blank' &&
    /[?&]__longmont_mobile_audit_routes=/.test(currentUrl);
  const routeTransportMatch = hasRouteTransport
    ? currentUrl.match(/[?&]__longmont_mobile_audit_routes=([A-Za-z0-9_-]*)(?:[&#]|$)/)
    : null;
  const encodedRoutes = hasRouteTransport ? (routeTransportMatch?.[1] ?? '') : null;
  if (encodedRoutes !== null) {
    try {
      if (!/^[A-Za-z0-9_-]+$/.test(encodedRoutes)) throw new Error('invalid base64url');
      const { canonical, parsed } = await page.evaluate((encoded) => {
        const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
        const bytes = Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
        const canonicalValue = btoa(String.fromCharCode(...bytes))
          .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return { canonical: canonicalValue, parsed: JSON.parse(new TextDecoder().decode(bytes)) };
      }, encodedRoutes);
      if (canonical !== encodedRoutes) throw new Error('non-canonical base64url');
      const validRoute = (route) => {
        if (typeof route !== 'string' || route.length > 2048 || !route.startsWith('/')) return false;
        if (route === '/') return true;
        // Check each bounded segment once; overlapping repetitions can backtrack exponentially.
        return route.slice(1).split('/').every((segment) => segment.length > 0 &&
          segment[0] !== '-' && segment[segment.length - 1] !== '-' &&
          !/[^a-z0-9-]/.test(segment));
      };
      if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 50 || !parsed.every(validRoute)) {
        throw new Error('expected 1-50 normalized same-origin routes');
      }
      requestedRoutes = parsed;
    } catch (error) {
      throw new Error(`Invalid targeted mobile audit route transport: ${error.message}`, { cause: error });
    }
  }

  async function navigateToRenderedRoute(url) {
    const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
    if (!response || !response.ok()) {
      throw new Error(`Mobile audit navigation failed (${response?.status() ?? 'no response'}): ${url}`);
    }
    await page.waitForFunction(() =>
      document.readyState === 'complete' &&
      Boolean(document.querySelector('#root')?.childElementCount) &&
      !document.querySelector('#root [role="status"][aria-live="polite"]')
    );
  }

  async function sameOriginRoutesFromCurrentPage() {
    return page.evaluate(() => {
      const origin = window.location.origin;
      return Array.from(document.querySelectorAll('a[href]'))
        .map((anchor) => {
          const resolver = document.createElement('a');
          resolver.href = anchor.getAttribute('href');
          return resolver;
        })
        .filter((url) => url.origin === origin)
        .map((url) => `${url.pathname}${url.search}${url.hash}`);
    });
  }

  await navigateToRenderedRoute(`${baseUrl}/`);
  const discoveredRoutes = await sameOriginRoutesFromCurrentPage();
  const latestEditionRoute = discoveredRoutes.find((route) => route.startsWith('/edition/'));
  const routes = Array.from(new Set(
    requestedRoutes ?? [...seededRoutes, latestEditionRoute].filter(Boolean)
  ));

  const results = [];

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    for (const route of routes) {
      const url = `${baseUrl}${route}`;
      await navigateToRenderedRoute(url);
      // Below-the-fold lazy images never start loading without scrolling; load them so every image is still audited.
      await page.evaluate(() => {
        document.querySelectorAll('img[loading="lazy"]').forEach((image) => { image.loading = 'eager'; });
      });
      await page.waitForFunction(
        () => Array.from(document.images).every((image) => image.complete),
        undefined,
        { timeout: 10_000 }
      );
      await page.waitForTimeout(100);

      const audit = await page.evaluate(() => {
        const viewportWidth = window.innerWidth;
        const visibleElements = Array.from(document.body.querySelectorAll('*'))
          .filter((element) => {
            const style = window.getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return style.display !== 'none' &&
              style.visibility !== 'hidden' &&
              rect.width > 1 &&
              rect.height > 1;
          });

        function isContainedByHorizontalScroller(element) {
          let parent = element.parentElement;
          while (parent && parent !== document.body) {
            const style = window.getComputedStyle(parent);
            const rect = parent.getBoundingClientRect();
            const allowsHorizontalScroll = ['auto', 'scroll', 'hidden'].includes(style.overflowX);
            if (allowsHorizontalScroll && rect.left >= -2 && rect.right <= viewportWidth + 2) {
              return true;
            }
            parent = parent.parentElement;
          }
          return false;
        }

        const overflowingElements = visibleElements
          .map((element) => {
            const rect = element.getBoundingClientRect();
            const tag = element.tagName.toLowerCase();
            const className = typeof element.className === 'string' ? element.className : '';
            return {
              element,
              tag,
              className: className.slice(0, 140),
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
            };
          })
          .filter((item) => (item.left < -2 || item.right > viewportWidth + 2) && !isContainedByHorizontalScroller(item.element))
          .map((item) => ({
            tag: item.tag,
            className: item.className,
            left: item.left,
            right: item.right,
            width: item.width,
          }))
          .slice(0, 10);

        const brokenImages = Array.from(document.images)
          .filter((image) => image.complete && image.naturalWidth === 0)
          .map((image) => image.currentSrc || image.src)
          .slice(0, 10);

        const mediaLayoutFailures = Array.from(document.querySelectorAll(
          '.article-media, .slideshow-frame, .slideshow-embed-frame, .slideshow-embed-mobile'
        ))
          .filter((element) => {
            const style = window.getComputedStyle(element);
            return style.display !== 'none' && style.visibility !== 'hidden';
          })
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              selector: element.className,
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            };
          })
          .filter((media) =>
            media.left < -2 ||
            media.right > viewportWidth + 2 ||
            media.width < Math.min(260, viewportWidth * 0.72) ||
            media.height < 80
          )
          .slice(0, 10);

        const unreadableReleaseTables = Array.from(document.querySelectorAll('.release-table-wrap'))
          .map((wrapper) => {
            const table = wrapper.querySelector('table');
            if (!table) return null;

            return {
              wrapperWidth: Math.round(wrapper.getBoundingClientRect().width),
              tableWidth: Math.round(table.getBoundingClientRect().width),
              scrollWidth: Math.round(wrapper.scrollWidth),
              clientWidth: Math.round(wrapper.clientWidth),
            };
          })
          .filter((table) => table && table.scrollWidth <= table.clientWidth + 1);

        const unreadableMarkdownTables = Array.from(document.querySelectorAll(
          '.markdown-table-scroll table:has(tr > :nth-child(3))'
        )).map((table) => {
          const wrapper = table.parentElement;
          const cells = Array.from(table.querySelectorAll('th, td'));
          return {
            tableWidth: table.getBoundingClientRect().width,
            clientWidth: wrapper.clientWidth,
            scrollWidth: wrapper.scrollWidth,
            minimumCellWidth: Math.min(...cells.map((cell) => cell.getBoundingClientRect().width)),
            minimumFontSize: Math.min(...cells.map((cell) => parseFloat(getComputedStyle(cell).fontSize))),
          };
        }).filter((table) =>
          table.scrollWidth <= table.clientWidth + 1 ||
          table.minimumCellWidth < 159 || table.minimumFontSize < 14
        );

        return {
          title: document.title,
          viewportWidth,
          scrollWidth: document.documentElement.scrollWidth,
          bodyScrollWidth: document.body.scrollWidth,
          overflowingElements,
          brokenImages,
          mediaLayoutFailures,
          unreadableReleaseTables,
          unreadableMarkdownTables,
        };
      });

      const cleanRoute = route === '/' ? 'home' : route.replace(/^\/+/, '').replace(/[^a-z0-9-]+/gi, '-');
      const screenshot = viewport.name === 'iphone-12'
        ? `${outputDir}/${viewport.name}-${cleanRoute}.png`
        : undefined;
      if (screenshot) {
        await page.screenshot({ path: screenshot, fullPage: true });
      }

      results.push({
        viewport,
        route,
        screenshot,
        ...audit,
      });
    }
  }

  const failures = results.filter((result) =>
    result.scrollWidth > result.viewportWidth + 1 ||
    result.bodyScrollWidth > result.viewportWidth + 1 ||
    result.overflowingElements.length > 0 ||
    result.brokenImages.length > 0 ||
    result.mediaLayoutFailures.length > 0 ||
    result.unreadableReleaseTables.length > 0 ||
    result.unreadableMarkdownTables.length > 0
  );

  if (failures.length > 0) {
    throw new Error(`Mobile audit failed: ${JSON.stringify(failures, null, 2)}`);
  }

  return {
    status: 'PASS',
    routes,
    screenshots: results.flatMap((result) => result.screenshot ? [result.screenshot] : []),
  };
}
