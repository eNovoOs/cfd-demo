# SEO checklist

Canonical host is `https://www.childfam-dev.com`, with no trailing slash except on the home page. That matches the links already in the site and `trailingSlash: false` in `vercel.json`.

## Done in the code

- Unique titles and meta descriptions on every page, with the practice name and Oakland, NJ where it reads naturally.
- A canonical tag on every page.
- Open Graph and Twitter card tags on every page, including image width and height.
- Social share images at 1200 by 630: `assets/og-card.jpg` for the practice, `assets/og-harbor.jpg` for Harbor Academy, and `assets/og-floortime.jpg` for the Floortime Program. They use the V2 colors, the logo, and photos already published on the site.
- Favicon and apple touch icon were already linked. They are still on every page.
- `robots.txt` allows crawling and points at the sitemap. Thank-you pages, the ad landing pages under `/lp/`, the booking page, the benefits form, and the 404 use `noindex`. They are not blocked in `robots.txt`, so the noindex tag can be read, and the ad pages still load.
- `sitemap.xml` lists the indexable pages and every Learning Hub post, with `lastmod` dates taken from the dates on the posts or from this update.
- JSON-LD on the home page: a MedicalClinic and LocalBusiness entry with the name, logo, address, phone, email, and the Instagram profile already used by the practice. Area served is Oakland, Bergen County, and Passaic County. Harbor Academy is marked as a preschool. The Floortime Program and individual therapies are Service entries.
- BreadcrumbList on inner pages. FAQPage schema remains only where a visible FAQ was already on the page. Learning Hub posts use BlogPosting with the date printed on the post.
- One h1 per page. Posts link to the related program. Images that were missing width and height now have them. Below-the-fold images use lazy loading. The hero image and the font files are preloaded or preconnected.
- Photos already in the repo are under about 125 KB each, so they were not recompressed.

## Left out, because the site does not state them

- A map pin (latitude and longitude). The street address is published. An exact pin was not, so none was added.
- Hours of operation.
- Star ratings, review counts, or review schema.
- A price range. An older `priceRange` value was removed.
- Named nearby towns other than Oakland. Fairfield is described on the site as coming soon, so it is not listed as a place we serve today.
- The Facebook page. Brand notes say that profile still carries another name, so it is not in `sameAs`. Instagram is included because it was already the practice profile on the site.

Bergen County is the county of the Oakland address. Passaic County is included because this ranking pass asked for the surrounding county. The visible copy still names Oakland and northern New Jersey, not a list of towns.

## What the owner needs to do outside the code

1. In Google Search Console, add and verify `https://www.childfam-dev.com`, then submit `https://www.childfam-dev.com/sitemap.xml`.
2. Claim and complete the Google Business Profile. Use the same name, address, and phone as the site: Child & Family Development, 350 Ramapo Valley Rd, Suite 100, Oakland, NJ 07436, 973-830-9248. Add the website, the categories that match the practice, and current photos the practice has consent to use.
3. Keep the name, address, and phone identical on every directory and citation.
4. Ask families for Google reviews on the Business Profile. Do not add review text or star ratings to the website until they are real and the practice wants them published.
