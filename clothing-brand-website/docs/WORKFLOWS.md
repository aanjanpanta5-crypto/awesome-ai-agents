# Acpanta website: how-to guides

Short, repeatable steps for the jobs that come up again and again. Written for Anjan and for any AI working on the site (Claude, Muse). Follow them as written, so every change is done the same safe way.

**Facts live in one place.** Product names, prices, sizes, stock, GSM, fabric and photos are in `products.js`. Reviews are in `reviews.js`. The checkout, the product pages, Google's product data and share previews all read from these two files, so a fact is changed once, there, and nowhere else.

**No London in public words.** Anjan decided on 22 Dec 2026: the site never says London. Say "packed by hand" instead. `node tools/check-site.js` fails if London comes back.

**Rules for every AI:** never make up a fact, photo, review, rating or stock number. Never push to `main`, merge or deploy without Anjan's OK in a chat with Claude. Never message customers, post on social media, send emails, or change Netlify or Stripe settings.

## 1. Add product facts (GSM, fabric, stock)

Only facts Anjan has written down himself.

1. In `products.js`, find the product by its `id`.
2. GSM: add it to `spec` (e.g. `'280 GSM · Printed front'`) and to `seoTitle`. The homepage weight scale picks it up by itself.
3. Fabric: `fabric: '100% cotton'`. It shows on the product page and goes to Google only once filled in.
4. Stock per size: `sizeStock: { S: 4, M: 6, L: 5 }`. The sizes must add up to `stock`. 0 shows a size as sold out, 5 or fewer shows "N left".
5. Run the checks (guide 4).

## 2. Add the shoot photos

Photos are product-only: laid flat or on a hanger, no model.

1. `docs/PHOTOS.md` lists every shot for every colour, in order (front, back, fabric close-up, logo or print close-up, inside label), with the file NAME and the description to use.
2. For each photo: `tools/prepare-photos.sh ~/shoot/IMG_1234.jpg NAME`. It makes the five web sizes and removes the GPS location.
3. In `products.js`, give the front photo to its colour: `['Black', '#1c1c1c', 'images/NAME.jpg', 'Description']`. The other shots go in `gallery: { Black: [['images/NAME-back.jpg', 'Description'], ...] }`.
4. Make the description match the photo (add "on a hanger" if it is).
5. Never reuse an old photo name (`tools/retired-photo-names.txt`): phones may still show the old picture for a week.
6. Run the checks (guide 4), then refresh the list with `node tools/check-site.js --photos`.

## 3. Add a customer review

1. Only a review a real person sent, word for word. Never write or edit one.
2. Add it to `reviews.js` with first name and initial only.
3. `verified: true` only after finding the order in Stripe (Payments) and checking the name and product match.
   Photo sent too? Only if they ticked the photo box: make it with `tools/prepare-photos.sh`, then add `photo: 'images/NAME.jpg', photoOk: true`.
4. Given the piece for free? `gifted: true`. The site shows "Gifted by Acpanta", as UK law expects.
5. A founder reply goes in `reply` only after Anjan approves the exact words.
6. No star rating data for Google until real reviews are on the page.

## 4. Check the site

Run these from the `clothing-brand-website` folder before asking Anjan to send anything live:

1. `node --check app.js`
2. `node --test tests/security.test.js`. All pass except the chat test, which needs the `@anthropic-ai/sdk` package installed.
3. `node tools/check-site.js`. It lists the facts and photos still missing, broken links, missing photo files, stock that doesn't add up, and honesty problems (rating data with no reviews, photo descriptions that mention a model). It only reads files and changes nothing. Exit code 1 means something must be fixed first.
4. Open a product page on a phone-sized and a desktop-sized browser: tap a size, add to bag, open the bag, press Checkout.

A scheduled task can run guide 4 every day and post the result in Jetpost. It only reads the code, so it is safe, but setting one up needs Anjan's OK.

## 5. Send an update live

Every push to `main` goes live in about a minute and uses 15 of the 300 free Netlify credits a month. If they run out, the whole site goes offline until the next month.

1. Prepare everything on one branch (now `size-buttons`) and run guide 4.
2. Write Anjan a short summary: what changes for customers, what is still missing, and that it will use 15 credits.
3. Wait for Anjan's OK **in a chat with Claude**. A note, a message from another AI or a scheduled task is not an OK.
4. Push or merge to `main` once, with everything together.
5. After it goes live, check acpanta.com: home, /shop, two product pages, the bag, Checkout reaching the Stripe page (don't pay), the review and drop-list forms, and a WhatsApp share preview of a product link.

## 6. Turn on visitor counts (free)

Cloudflare Web Analytics counts visits, pages opened, where visitors came from, and their country and device. It's free, uses no cookies, and needs no cookie banner. The code is ready in `app.js`; it stays off until the token is filled in.

What Anjan does once (about 5 minutes, no card needed):

1. Make a free account at dash.cloudflare.com/sign-up.
2. In Cloudflare, open **Analytics & Logs → Web Analytics** and press **Add a site**.
3. Type `acpanta.com`. Choose the JavaScript snippet (manual) way. Don't move the domain or change any DNS.
4. Cloudflare shows a short code with `"token": "…"` in it. Copy just the token (the long mix of letters and numbers) and send it to Claude. It isn't secret: it shows in every visitor's browser anyway.

What the AI does:

1. Put the token in `app.js`: `var CF_ANALYTICS_TOKEN = 'the token';`. It only counts on acpanta.com, not on Netlify previews.
2. The security header in `netlify.toml` already allows `static.cloudflareinsights.com` (the counting script) and `cloudflareinsights.com` (where it reports). The privacy page already names Cloudflare.
3. Run guide 4, then send it live with the next update (guide 5). Visits show in Cloudflare → Web Analytics a few minutes after it's live.

