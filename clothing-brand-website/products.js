/* Acpanta product catalogue. Shared by the website (app.js) and the Stripe checkout function,
   so the price a customer pays always comes from this file, never from the browser.
   price: pounds (GBP). colors: [name, swatch hex, optional photo, photo description. variantLabel: 'Colour' (default) or e.g. 'Design'. details: optional list shown under 'Details'. why: optional note explaining the price. model: optional fit note, only if a person ever wears the piece in a photo (not needed now: Anjan's photos are product-only, laid flat or on a hanger). fabric: optional composition, e.g. '100% cotton' (shown on the product page and to Google only when filled in). stock: 0 marks the whole product sold out. soldOut: optional list of sold-out sizes, e.g. ['L']. sizeStock: optional pieces left per size, e.g. { S: 4, M: 3, L: 6, XL: 0 } (shows 'M (3 left)' at 5 or fewer, 0 = sold out). stock: pieces in stock (update by hand as items sell).
   drop: optional label for pieces outside Batch 01 (e.g. 'New drop'); they don't count towards the 185. digital: true for gift cards (no delivery, no size). shape: drawing used for the product picture. print: 'logo' (small chest logo), 'graphic' (large front print) or none.
   gallery: optional extra shoot photos for a colour, shown after its main photo on the product page, in this order: back, fabric close-up, logo or print close-up, inside label. Each is [photo, what the photo shows].
   An AI-made picture gets 'ai' as a third item: [photo, description, 'ai']. Nothing on the page says so (Anjan's choice), but it stays out of Google's product data, and its file keeps the AI tag Google Shopping asks for.
   Shoot photos are product-only (laid flat or on a hanger, no model). docs/PHOTOS.md lists every file name and description, ready to copy.
   Make each photo with tools/prepare-photos.sh, e.g. gallery: { Black: [['images/printed-tee-black-back.jpg', 'Back of the black Printed Tee'], ['images/printed-tee-black-fabric.jpg', 'Close-up of the black Printed Tee fabric']] } 
   sizeNote: optional one-line size note shown under the spec on the product page (hoodies: Asian sizing).
   was: optional old price for a real sale, e.g. was: 34.99, wasDates: '1 Jan to 20 Feb 2027'. Shows the old price crossed out,
        the new price in red and a Sale badge. ONLY a price customers really paid on the site just before, for a fair length of time:
        made-up or very old 'was' prices are misleading and against UK law. wasDates is a private note of when it was sold at that price.
   hidden: true leaves a whole piece out of the shop until it has photos; hiddenColors: ['White'] does the same for single colours (see the end of this list).
   a fifth colour item 'later' shows that colour's main photo after its first gallery photo (so a photo of the piece being worn comes first).
   noSizeFinder: true hides 'Find my size' (it only knows chest sizes). care: 'label' shows just 'Always check the care label' until the real care steps are written down. */
(function (root) {
  var SIZES = ['S', 'M', 'L'];
  var BW = [['Black', '#1c1c1c'], ['White', '#f3f3f1']];
  var PRODUCTS = [
    { id: 'logo-tee', fabric: '100% cotton', story: `Sam had watched the same market for two years. Every morning Sam made a list, every evening Sam said tomorrow. The list got longer. The account stayed small.

One Monday Sam stopped planning and placed the first small trade they'd been afraid of. It lost. They placed the next one anyway. By spring they had something they'd never had before: experience, and proof that they could stand it.

The chance doesn't come back with the same price tag. Take it small, take it early, and keep going.

Logo Tee: 260 GSM, structured drape, the Acpanta logo on the chest. Start here.`, seoTitle: 'Heavyweight Logo T-Shirt UK · 260 GSM', seoDesc: 'Heavyweight 260 GSM T-shirt with the Acpanta logo on the chest, in black or white. Sizes S to L.', name: 'Logo Tee', cat: 'T-shirts', price: 15.99, shape: 'tee', print: 'logo', spec: 'Dense 260 GSM cotton · Acpanta chest logo', colors: [['Black', '#1c1c1c'], ['White', '#f3f3f1']], gallery: { Black: [
        ['images/logo-tee-black-front-worn.jpg', 'The black Logo Tee being worn, front, logo on the chest', 'ai'],['images/logo-tee-black-flat.jpg', 'The black Logo Tee laid flat, logo on the chest', 'ai'], ['images/logo-tee-black-side-worn.jpg', 'The black Logo Tee being worn, side view', 'ai'], ['images/logo-tee-black-back-worn.jpg', 'The black Logo Tee being worn, back view', 'ai'], ['images/logo-tee-black-smile-worn.jpg', 'The black Logo Tee being worn, front, logo on the chest', 'ai'], ['images/logo-tee-black-arms-crossed-worn.jpg', 'The black Logo Tee being worn, arms crossed, logo on the chest', 'ai'], ['images/logo-tee-black-straight-worn.jpg', 'The black Logo Tee being worn, front, logo on the chest', 'ai'], ['images/logo-tee-black-logo-close-up.jpg', 'Close-up of the Acpanta logo on the black Logo Tee', 'ai'], ['images/logo-tee-black-flat-grey.jpg', 'The black Logo Tee laid flat on a grey surface, logo on the chest', 'ai'], ['images/logo-tee-black-flat-wood.jpg', 'The black Logo Tee laid flat on wood, logo on the chest', 'ai'],
        ['images/logo-tee-black-flat-beige.jpg', 'The black Logo Tee laid flat, logo on the chest', 'ai'],
        ['images/logo-tee-black-flat-stone.jpg', 'The black Logo Tee laid flat on stone, logo on the chest', 'ai'],
        ['images/logo-tee-black-flat-linen2.jpg', 'The black Logo Tee laid flat on linen, logo on the chest', 'ai'],
        ['images/logo-tee-black-studio-front-worn.jpg', 'The black Logo Tee being worn, front, logo on the chest', 'ai'],
        ['images/logo-tee-black-studio-side-worn.jpg', 'The black Logo Tee being worn, three-quarter view, logo on the chest', 'ai'],
        ['images/logo-tee-black-flat-studio.jpg', 'The black Logo Tee laid flat, logo on the chest', 'ai'],
        ['images/logo-tee-black-studio-back-worn.jpg', 'The black Logo Tee being worn, back', 'ai'],
        ['images/logo-tee-black-seated-worn.jpg', 'The black Logo Tee being worn, seated, logo on the chest', 'ai']
      ], White: [
        ['images/logo-tee-white-front-worn.jpg', 'The white Logo Tee being worn, front, logo on the chest', 'ai'],['images/logo-tee-white-five-looks.jpg', 'The white Logo Tee worn five ways, from casual street to layered street, logo on the chest', 'ai'],['images/logo-tee-white-worn.jpg', 'The white Logo Tee being worn, logo on the chest', 'ai'], ['images/logo-tee-white-back-worn.jpg', 'The white Logo Tee being worn, back view', 'ai'], ['images/logo-tee-white-flat-front.jpg', 'The white Logo Tee laid flat, logo on the chest', 'ai'], ['images/logo-tee-white-flat-oak.jpg', 'The white Logo Tee laid flat on oak, logo on the chest', 'ai'], ['images/logo-tee-white-flat-linen.jpg', 'The white Logo Tee laid flat on linen, logo on the chest', 'ai'],
        ['images/logo-tee-white-neck-back-worn.jpg', 'The white Logo Tee being worn, back, small Acpanta name at the neck', 'ai'],
        ['images/logo-tee-white-neck-back-grey-worn.jpg', 'The white Logo Tee being worn, back, small Acpanta name at the neck', 'ai'],
        ['images/logo-tee-white-neck-back-turn-worn.jpg', 'The white Logo Tee being worn, back, turned slightly', 'ai'],
        ['images/logo-tee-white-neck-back-hands-worn.jpg', 'The white Logo Tee being worn, back, hands together', 'ai'],
        ['images/logo-tee-white-neck-back-flat.jpg', 'The white Logo Tee, back, small Acpanta name at the neck', 'ai'],
        ['images/logo-tee-white-folded.jpg', 'The white Logo Tee folded, logo on the chest', 'ai'],
        ['images/logo-tee-white-logo-flat.jpg', 'The white Logo Tee laid flat, Acpanta logo on the chest', 'ai']
      ] }, sizes: SIZES, stock: 100, badge: 'New' },
    { id: 'printed-tee', fabric: '100% cotton', hidden: true, story: `Maya wrote the rules on a sticky note and never broke them: small size, clear exit, no revenge trades. Everyone said Maya was too careful, and Maya let them talk.

Then one day the setup Maya had waited a whole month for appeared, exactly as drawn. Everyone else was looking the other way. Maya took it.

Patience is not the same as hiding. The trader who waits and then acts beats the one who only ever watches.

Printed Tee: substantial weight, print on the front, for the days you want it said out loud.`, seoTitle: 'Printed T-Shirt UK · Substantial Weight', seoDesc: 'Substantial-weight printed T-shirt from Acpanta, with the print on the front.', name: 'Printed Tee', cat: 'T-shirts', price: 19.99, shape: 'tee', print: 'graphic', spec: 'Substantial weight · Printed front', colors: BW, sizes: SIZES, stock: 20 },
    { id: 'logo-hoodie', fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', hidden: true, story: `Arjun lost three trades in a row on a cold Tuesday and almost closed the screen for good. Instead Arjun did something simple: put on the heaviest hoodie in the house, made tea, and wrote down what had actually gone wrong.

Not the market. Arjun. Entered too early, ignored the stop, chased.

Arjun fixed the one thing. The next week looked different. The comeback usually starts with the boring decision to stay in the room.

Heavyweight Logo Hoodie: 430 GSM, our heaviest piece, for the long cold days.`, seoTitle: 'Heavyweight Logo Hoodie UK · 430 GSM', seoDesc: 'Our heaviest piece: a 430 GSM heavyweight hoodie with the Acpanta logo.', name: 'Heavyweight Logo Hoodie', cat: 'Hoodies', price: 34.99, shape: 'hood', print: 'logo', spec: '430 GSM · Our heaviest piece · Acpanta logo', colors: BW, sizes: SIZES, stock: 20 },
    { id: 'boxy-hoodie', fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', hiddenColors: ['Don\'t Look Back'], story: `Leo kept two versions of the same person: the one who planned, and the one who did. The planner was brilliant. The doer was nowhere.

So Leo made one rule: act on the plan within sixty seconds, or delete it. It felt reckless for a week. Then it felt like momentum.

Most chances aren't lost to a bad decision. They're lost to a long pause. Close the gap between knowing and doing.

Boxy Hoodie: 400 GSM cotton, boxy cut, pre-shrunk and bio-washed. Choose Light Up or plain.`, seoTitle: 'Heavyweight Boxy Hoodie UK · 400 GSM Cotton', seoDesc: '400 GSM heavyweight cotton hoodie in a boxy cut, with a back print or plain.', name: 'Boxy Hoodie', cat: 'Hoodies', price: 34.99, shape: 'boxy', spec: 'Dense 400 GSM cotton · Boxy, print or plain', variantLabel: 'Design',
      colors: [
        ['Light Up', '#1c1c1c'],
        ["Don't Look Back", '#1c1c1c'],
        ['Plain', '#1c1c1c']
      ],
      details: ['Heavyweight cotton', 'Boxy fit', 'Pre-shrunk and bio-washed', 'Heavy, but soft to wear', 'Burr-free finish', 'Colour-fast, so it resists fading', 'Black'],
      gallery: {
      'Light Up': [
        ['images/boxy-hoodie-light-up-back-worn.jpg', 'The Light Up Boxy Hoodie being worn, back, showing the Light Up print', 'ai'],
        ['images/boxy-hoodie-light-up-back-turn-worn.jpg', 'The Light Up Boxy Hoodie being worn, back, turned slightly', 'ai'],
        ['images/boxy-hoodie-light-up-print-close-worn.jpg', 'The Light Up Boxy Hoodie being worn, back, hood up', 'ai'],
        ['images/boxy-hoodie-light-up-print-up-close.jpg', 'Close-up of the Light Up print on the back of the hoodie', 'ai'],
        ['images/boxy-hoodie-light-up-back-flat.jpg', 'The Light Up Boxy Hoodie laid flat, back, showing the Light Up print', 'ai'],
        ['images/boxy-hoodie-light-up-back-grey-flat.jpg', 'The Light Up Boxy Hoodie laid flat on grey, back, showing the Light Up print', 'ai'],
        ['images/boxy-hoodie-light-up-hood-up-close.jpg', 'The Light Up Boxy Hoodie, back print up close', 'ai'],
        ['images/boxy-hoodie-light-up-back-flat-two.jpg', 'The Light Up Boxy Hoodie laid flat, back, showing the Light Up print', 'ai'],
        ['images/boxy-hoodie-light-up-back-beige-flat.jpg', 'The Light Up Boxy Hoodie laid flat on beige, back, showing the Light Up print', 'ai'],
        ['images/boxy-hoodie-light-up-back-dark-flat.jpg', 'The Light Up Boxy Hoodie laid flat on a dark surface, back, showing the Light Up print', 'ai']
      ],
      'Plain': [
        ['images/boxy-hoodie-plain-front-worn.jpg', 'The plain black Boxy Hoodie being worn, front', 'ai'],
        ['images/boxy-hoodie-plain-folded-label-card.jpg', 'The plain black Boxy Hoodie folded, with a card that says Check the label', 'ai']
      ]
    },
      sizes: SIZES, stock: 20 },
    // Taken off sale at Anjan's request, 26 Dec 2026 (PLEASURES is another brand's name). Only put back with written permission from the owner and his OK.
    { id: 'pleasures-hoodie', hidden: true, fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', story: `Nia traded all week and never once treated themself to anything. Every win went straight back into the account, every Friday felt like another Monday.

A mentor said one thing to Nia: the work is for a life, not instead of one. So with the next profit, Nia spent a slice on something long wanted, and went back to work lighter.

Discipline and reward belong together. Earn it, enjoy it, repeat it.

Pleasures Hoodie: 400 GSM cotton, boxy cut, back print. A reminder to enjoy the climb.`, seoTitle: 'Pleasures Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Pleasures back print.', name: 'Pleasures Hoodie', cat: 'Hoodies', price: 34.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Pleasures', '#1c1c1c']], gallery: { 'Pleasures': [['images/pleasures-hoodie-back-worn.jpg', 'The Pleasures Hoodie being worn, back, showing the Pleasures print', 'ai']] }, sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'dice-hoodie', fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', hidden: true, story: `Kabir loved the thrill. Big size, no stop, hope doing the work. Two wins in a row felt invincible. Then most of it was gone in one afternoon.

That evening Kabir set a rule that changed everything: the risk on any single trade could never be more than Kabir was happy to lose.

Taking a chance isn't throwing the dice blindly. It's choosing a bet you can survive and then letting it play out.

Dice Hoodie: 400 GSM cotton, boxy cut, back print. Smart risk, not blind luck.`, seoTitle: 'Dice Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Dice back print.', name: 'Dice Hoodie', cat: 'Hoodies', price: 34.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Dice', '#1c1c1c']], sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'take-the-risk-hoodie', fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', story: `Rin had the idea for months. A small brand, a few pieces, a website. Every time Rin opened the page to start, there was a reason to close it. Not ready. Not enough money. Not the right time.

A year later Rin saw someone else selling almost exactly what had been pictured, and the only difference between them was that the other person had started.

You won't feel ready. Nobody does. Take the risk, or lose the chance.

Take The Risk Hoodie: 400 GSM cotton, boxy cut, with the Take The Risk back print.`, seoTitle: 'Take The Risk Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Take The Risk back print.', name: 'Take The Risk Hoodie', cat: 'Hoodies', price: 34.99, shape: 'boxy', spec: 'Dense 400 GSM cotton · Statement back print', variantLabel: 'Design', colors: [['Take The Risk', '#1c1c1c']], gallery: { 'Take The Risk': [['images/take-the-risk-hoodie-back-worn.jpg', 'The Take The Risk Hoodie being worn, back, showing the Take The Risk print', 'ai'], ['images/take-the-risk-hoodie-back-print-worn.jpg', 'The Take The Risk Hoodie being worn, back, the Take The Risk print up close', 'ai'], ['images/take-the-risk-hoodie-back-full-worn.jpg', 'The Take The Risk Hoodie being worn, full back view', 'ai'], ['images/take-the-risk-hoodie-print-close-up.jpg', 'Close-up of the Take The Risk print on the back of the hoodie', 'ai']] }, sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'plain-hoodie', fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', hiddenColors: ['White'], story: `Omar didn't need a slogan on the chest. Omar needed quiet. Screens off at six, the same walk every evening, the same plain hoodie on the hook by the door.

Those were the days Omar made the best decisions: no noise, no panic, nothing to prove to anyone.

Sometimes the edge isn't a new strategy. It's a calm mind and a routine you keep.

Plain Hoodie: 430 GSM, no print, nothing but weight. For the days you work in silence.`, seoTitle: 'Plain Heavyweight Hoodie UK · 430 GSM', seoDesc: '430 GSM heavyweight plain hoodie, no print, in black. Sizes S to L.', name: 'Plain Hoodie', cat: 'Hoodies', price: 34.99, shape: 'hood', spec: 'Our heaviest, 430 GSM · Plain, no print', colors: [['Black', '#1c1c1c'], ['White', '#f3f3f1']], gallery: { Black: [['images/plain-hoodie-black-front-worn.jpg', 'The black Plain Hoodie being worn, front', 'ai'], ['images/plain-hoodie-black-back-worn.jpg', 'The black Plain Hoodie being worn, back', 'ai'], ['images/plain-hoodie-black-smile-worn.jpg', 'The black Plain Hoodie being worn, front, hood down', 'ai'], ['images/plain-hoodie-black-close-worn.jpg', 'The black Plain Hoodie being worn, close up of the front', 'ai'], ['images/plain-hoodie-black-straight-worn.jpg', 'The black Plain Hoodie being worn, front, drawstrings and pocket', 'ai'],
        ['images/plain-hoodie-black-side-turn-worn.jpg', 'The black Plain Hoodie being worn, side view', 'ai'],
        ['images/plain-hoodie-black-side-pocket-worn.jpg', 'The black Plain Hoodie being worn, side view, hands in the pocket', 'ai'],
        ['images/plain-hoodie-black-profile-worn.jpg', 'The black Plain Hoodie being worn, side view', 'ai'],
        ['images/plain-hoodie-black-studio-side-worn.jpg', 'The black Plain Hoodie being worn, side view', 'ai'],
        ['images/plain-hoodie-black-studio-pocket-worn.jpg', 'The black Plain Hoodie being worn, side view, front pocket', 'ai'],
        ['images/plain-hoodie-black-dark-side-worn.jpg', 'The black Plain Hoodie being worn, side view, dark background', 'ai'],
        ['images/plain-hoodie-black-dark-pocket-worn.jpg', 'The black Plain Hoodie being worn, side view, front pocket', 'ai'],
        ['images/plain-hoodie-black-grey-turn-worn.jpg', 'The black Plain Hoodie being worn, turned slightly', 'ai'],
        ['images/plain-hoodie-black-grey-front-worn.jpg', 'The black Plain Hoodie being worn, front', 'ai'],
        ['images/plain-hoodie-black-studio-front-worn.jpg', 'The black Plain Hoodie being worn, front, hood down', 'ai']
      ] }, sizes: ['S', 'M', 'L'], sizeStock: { S: 5, M: 5, L: 5 }, stock: 15, badge: 'New', drop: 'New drop' },
    { id: 'zip-hoodie', fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', hiddenColors: ['White'], story: `Tara's job was fast and the mornings were faster. Zip up, out the door, no time to overthink. Tara learned to treat decisions the same way: quick to start, quick to correct.

Tara's trades weren't always right. But Tara never sat frozen, and a small wrong move fixed in a minute cost far less than a perfect one never made.

Start before you feel ready. Adjust on the move.

Zip Hoodie: full zip, no logo. Easy on, easy off, ready to go.`, seoTitle: 'Zip Hoodie UK · 300 GSM, Full Zip, No Logo', seoDesc: '300 GSM full-zip hoodie with no logo.', name: 'Zip Hoodie', cat: 'Hoodies', price: 19.99, shape: 'zip', spec: 'Smooth 300 GSM cotton · Full zip, no logo', colors: [['Black', '#1c1c1c'], ['White', '#f3f3f1']], sizes: SIZES, stock: 20,
    gallery: { Black: [['images/zip-hoodie-black-front-worn.jpg','The black Zip Hoodie being worn, open, front, hood up','ai'], ['images/zip-hoodie-black-full-worn.jpg','The black Zip Hoodie being worn, open, hood up, full length','ai'], ['images/zip-hoodie-black-back-worn.jpg','The black Zip Hoodie being worn, back, hood up','ai'], ['images/zip-hoodie-black-hood-down-worn.jpg','The black Zip Hoodie being worn, open, hood down','ai'], ['images/zip-hoodie-black-hood-up-straight-worn.jpg','The black Zip Hoodie being worn, open, front, hood up','ai'], ['images/zip-hoodie-black-hood-up-hands-worn.jpg','The black Zip Hoodie being worn, open, hood up, hands in pockets','ai'], ['images/zip-hoodie-black-three-quarter-worn.jpg','The black Zip Hoodie being worn, open, turned to the side, hood up','ai']] } },
    { id: 'sweatshirt', fabric: '100% cotton', hiddenColors: ['White'], story: `Ben worked through every market cycle with the same steady habit: small, repeated, unglamorous. No big calls, no heroic days.

Ben's friends chased the loud wins and burned out. Ben kept showing up in the in-between, and after a few years the quiet compounding had done what the noise never could.

Consistency isn't exciting, and it works anyway. The chance is usually hidden inside the routine.

Heavyweight Sweatshirt: 320 GSM, soft structured drape, for the steady days.`, seoTitle: 'Heavyweight Sweatshirt UK · 320 GSM', seoDesc: '320 GSM heavyweight sweatshirt with a soft, structured drape.', name: 'Heavyweight Sweatshirt', cat: 'Sweatshirts', price: 16.99, shape: 'sweat', spec: 'Rich 320 GSM cotton · Soft structured drape', colors: BW, gallery: { Black: [['images/sweatshirt-black-front-worn.jpg', 'The black Heavyweight Sweatshirt being worn, front', 'ai'], ['images/sweatshirt-black-back-worn.jpg', 'The black Heavyweight Sweatshirt being worn, back', 'ai'], ['images/sweatshirt-black-back-close-worn.jpg', 'The black Heavyweight Sweatshirt being worn, back, close up', 'ai'], ['images/sweatshirt-black-side-worn.jpg', 'The black Heavyweight Sweatshirt being worn, side view', 'ai'], ['images/sweatshirt-black-side-turn-worn.jpg', 'The black Heavyweight Sweatshirt being worn, side view, turned', 'ai'],
        ['images/sweatshirt-black-back-close2-worn.jpg', 'The black Heavyweight Sweatshirt being worn, back, close up', 'ai'],
        ['images/sweatshirt-black-side-back-worn.jpg', 'The black Heavyweight Sweatshirt being worn, turned to the side', 'ai'],
        ['images/sweatshirt-black-back-hands-worn.jpg', 'The black Heavyweight Sweatshirt being worn, back', 'ai'],
        ['images/sweatshirt-black-flat-front.jpg', 'The black Heavyweight Sweatshirt laid flat, front', 'ai'],
        ['images/sweatshirt-black-folded.jpg', 'The black Heavyweight Sweatshirt folded, with the neck label', 'ai'],
        ['images/sweatshirt-black-label-close.jpg', 'Close-up of the neck label inside the black Heavyweight Sweatshirt', 'ai'],
        ['images/sweatshirt-black-hem-close.jpg', 'Close-up of the cuff and hem of the black Heavyweight Sweatshirt', 'ai'],
        ['images/sweatshirt-black-profile-worn.jpg', 'The black Heavyweight Sweatshirt being worn, side view', 'ai'],
        ['images/sweatshirt-black-profile-turn-worn.jpg', 'The black Heavyweight Sweatshirt being worn, three-quarter view', 'ai'],
        ['images/sweatshirt-black-profile-hands-worn.jpg', 'The black Heavyweight Sweatshirt being worn, side view, hands in pockets', 'ai']
      ] }, sizes: SIZES, stock: 5 },
    { id: 'boxy-jeans', stock: 20, sizeStock: { 28: 4, 30: 4, 32: 4, 34: 4, 36: 4 }, fabric: '98% cotton, 2% other fibres', name: 'Boxy Fit Jeans', cat: 'Jeans', price: 19.99, shape: 'pant', spec: 'Boxy fit · Sizes 28, 30, 32, 34, 36', seoTitle: 'Boxy Fit Jeans UK · Sizes 28 to 36', seoDesc: 'Boxy fit jeans from Acpanta, in sizes 28, 30, 32, 34 and 36.', colors: [['Blue', '#5f84ad']], sizes: ['28', '30', '32', '34', '36'], badge: 'New', drop: 'New drop', noSizeFinder: true, care: 'label', details: ['Boxy fit'],
    gallery: { Blue: [['images/jeans-boxy-fit-1.jpg', 'Boxy fit jeans in a mid blue wash, worn with a white T-shirt', 'ai'], ['images/jeans-boxy-fit-2.jpg', 'Boxy fit jeans in a light blue wash, worn with a black T-shirt', 'ai']] } },
    { id: 'plain-tee', stock: 4, fabric: '100% cotton', name: 'Plain Tee', cat: 'T-shirts', price: 15.99, shape: 'tee', spec: 'Dense 260 GSM cotton · No print, 5 colours',
    seoTitle: 'Plain T-Shirt UK · 5 Colours · 260 GSM', seoDesc: 'Plain 260 GSM T-shirt from Acpanta in lilac, tan, light blue, cream or white. Sizes S to L.',
    colors: [['Lilac', '#cbb0e0'], ['Tan', '#c9a978'], ['Light blue', '#9fd0e6'], ['Cream', '#ece4d2'], ['White', '#f3f3f1']],
    badge: 'New', drop: 'New drop', care: 'label', sizes: SIZES,
    gallery: {
      'Lilac': [
        ['images/plain-tee-lilac-front-worn.jpg', 'The lilac Plain Tee being worn, front', 'ai'],
        ['images/plain-tee-lilac-back-worn.jpg', 'The lilac Plain Tee being worn, back', 'ai'],
        ['images/plain-tee-lilac-side-worn.jpg', 'The lilac Plain Tee being worn, side view', 'ai'],
        ['images/plain-tee-lilac-leaning-worn.jpg', 'The lilac Plain Tee being worn, leaning on a wall', 'ai'],
        ['images/plain-tee-lilac-outfit-jeans-flat.jpg', 'The lilac Plain Tee laid flat with jeans and trainers', 'ai'],
        ['images/plain-tee-lilac-seated-worn.jpg', 'The lilac Plain Tee being worn, seated', 'ai']
      ],
      'Tan': [
        ['images/plain-tee-tan-front-worn.jpg', 'The tan Plain Tee being worn, front', 'ai'],
        ['images/plain-tee-tan-flat.jpg', 'The tan Plain Tee laid flat', 'ai'],
        ['images/plain-tee-tan-back-worn.jpg', 'The tan Plain Tee being worn, back', 'ai'],
        ['images/plain-tee-tan-side-worn.jpg', 'The tan Plain Tee being worn, side view', 'ai'],
        ['images/plain-tee-tan-street-walking-worn.jpg', 'The tan Plain Tee being worn, walking down a street', 'ai'],
        ['images/plain-tee-tan-park-front-worn.jpg', 'The tan Plain Tee being worn, front, in a park', 'ai']
      ],
      'Light blue': [
        ['images/plain-tee-light-blue-front-worn.jpg', 'The light blue Plain Tee being worn, front', 'ai'],
        ['images/plain-tee-light-blue-side-worn.jpg', 'The light blue Plain Tee being worn, side view', 'ai'],
        ['images/plain-tee-light-blue-flat.jpg', 'The light blue Plain Tee laid flat', 'ai'],
        ['images/plain-tee-light-blue-close-worn.jpg', 'The light blue Plain Tee being worn, front, close up', 'ai']
      ],
      'Cream': [
        ['images/plain-tee-cream-front-worn.jpg', 'The cream Plain Tee being worn, front', 'ai'],
        ['images/plain-tee-cream-side-worn.jpg', 'The cream Plain Tee being worn, side view', 'ai'],
        ['images/plain-tee-cream-flat.jpg', 'The cream Plain Tee laid flat', 'ai'],
        ['images/plain-tee-cream-close-worn.jpg', 'The cream Plain Tee being worn, front, close up', 'ai']
      ],
      'White': [
        ['images/plain-tee-white-front-worn.jpg', 'The white Plain Tee being worn, front', 'ai'],
        ['images/plain-tee-white-back-worn.jpg', 'The white Plain Tee being worn, back', 'ai'],
        ['images/plain-tee-white-back-turn-worn.jpg', 'The white Plain Tee being worn, back, turned', 'ai'],
        ['images/plain-tee-white-flat.jpg', 'The white Plain Tee laid flat', 'ai'],
        ['images/plain-tee-white-blank-flat.jpg', 'The white Plain Tee laid flat, front', 'ai'],
        ['images/plain-tee-white-hands-back-worn.jpg', 'The white Plain Tee being worn, back, hands together', 'ai']
      ]
    } },
    // Anjan, 26 Dec 2026: 1 piece in each size, £14.99. He said all T-shirts are 260 GSM and pure cotton with no polyester.
    { id: 'plain-blue-tee', stock: 3, sizeStock: { S: 1, M: 1, L: 1 }, fabric: '100% cotton', name: 'Plain Blue Tee', cat: 'T-shirts', price: 14.99, shape: 'tee', spec: 'Dense 260 GSM cotton · Plain, no print',
    seoTitle: 'Plain Royal Blue T-Shirt UK · 260 GSM', seoDesc: 'Plain royal blue 260 GSM cotton T-shirt from Acpanta, no print. Sizes S to L.',
    colors: [['Royal blue', '#0a2f9a']],
    badge: 'New', drop: 'New drop', care: 'label', sizes: SIZES,
    gallery: {
      'Royal blue': [
        ['images/plain-blue-tee-front-flat.jpg', 'The royal blue Plain Blue Tee laid flat, front', 'ai'],
        ['images/plain-blue-tee-back-flat.jpg', 'The royal blue Plain Blue Tee laid flat, back', 'ai']
      ]
    } },
    { id: 'reborn-tee', stock: 4, fabric: '100% cotton', name: 'Reborn Tee', cat: 'T-shirts', price: 19.99, shape: 'tee', spec: 'Dense 260 GSM cotton · Statement front print',
    seoTitle: 'Reborn Printed T-Shirt UK · 260 GSM', seoDesc: 'Black 260 GSM Reborn T-shirt from Acpanta with the Reborn print on the front. Sizes S to L.',
    colors: [['Black', '#1c1c1c']],
    badge: 'New', drop: 'New drop', care: 'label', sizes: SIZES,
    gallery: {
      'Black': [
        ['images/reborn-tee-black-front-worn.jpg', 'The black Reborn Tee being worn, front', 'ai'],
        ['images/reborn-tee-black-look-worn.jpg', 'The black Reborn Tee being worn, front, close up', 'ai'],
        ['images/reborn-tee-black-angle-worn.jpg', 'The black Reborn Tee being worn, three-quarter view', 'ai'],
        ['images/reborn-tee-black-side-worn.jpg', 'The black Reborn Tee being worn, side view', 'ai'],
        ['images/reborn-tee-black-full-worn.jpg', 'The black Reborn Tee being worn, full length', 'ai'],
        ['images/reborn-tee-black-jacket-worn.jpg', 'The black Reborn Tee being worn under an open jacket', 'ai']
      ]
    } },
    { id: 'tiger-tee', stock: 4, fabric: '100% cotton', name: 'Tiger Tee', cat: 'T-shirts', price: 19.99, shape: 'tee', spec: 'Dense 260 GSM cotton · Statement back print',
    seoTitle: 'Tiger Printed T-Shirt UK · 260 GSM', seoDesc: 'White 260 GSM Tiger T-shirt from Acpanta with the tiger print on the back. Sizes S to L.',
    colors: [['White', '#f3f3f1']],
    badge: 'New', drop: 'New drop', care: 'label', sizes: SIZES,
    gallery: {
      'White': [
        ['images/tiger-tee-white-back-worn.jpg', 'The white Tiger Tee being worn, back, showing the tiger print', 'ai'],
        ['images/tiger-tee-white-back-flat.jpg', 'The white Tiger Tee laid flat, back, showing the tiger print', 'ai'],
        ['images/tiger-tee-white-back-linen-flat.jpg', 'The white Tiger Tee laid flat on linen, back, showing the tiger print', 'ai'],
        ['images/tiger-tee-white-back-dark-flat.jpg', 'The white Tiger Tee laid flat on a dark surface, back, showing the tiger print', 'ai'],
        ['images/tiger-tee-white-green-flat.jpg', 'The white Tiger Tee laid flat on green, showing the tiger print', 'ai'],
        ['images/tiger-tee-white-dark-flat.jpg', 'The white Tiger Tee laid flat on a dark surface, showing the tiger print', 'ai']
      ]
    } },
    { id: 'phoenix-tee', stock: 4, fabric: '100% cotton', name: 'Phoenix Tee', cat: 'T-shirts', price: 19.99, shape: 'tee', spec: 'Dense 260 GSM cotton · Statement back print',
    seoTitle: 'Phoenix Printed T-Shirt UK · 260 GSM', seoDesc: 'Black 260 GSM Phoenix T-shirt from Acpanta with the phoenix print on the back. Sizes S to L.',
    colors: [['Black', '#1c1c1c']],
    badge: 'New', drop: 'New drop', care: 'label', sizes: SIZES,
    gallery: {
      'Black': [
        ['images/phoenix-tee-black-back-worn.jpg', 'The black Phoenix Tee being worn, back, showing the phoenix print', 'ai'],
        ['images/phoenix-tee-black-side-worn.jpg', 'The black Phoenix Tee being worn, back, turned slightly', 'ai'],
        ['images/phoenix-tee-black-print-close-worn.jpg', 'The black Phoenix Tee being worn, the phoenix print up close', 'ai'],
        ['images/phoenix-tee-black-full-worn.jpg', 'The black Phoenix Tee being worn, back, full length', 'ai'],
        ['images/phoenix-tee-black-back-close-worn.jpg', 'The black Phoenix Tee being worn, back, close up', 'ai'],
        ['images/phoenix-tee-black-back-flat.jpg', 'The black Phoenix Tee laid flat, back, showing the phoenix print', 'ai'],
        ['images/phoenix-tee-black-back-wood-flat.jpg', 'The black Phoenix Tee laid flat on wood, back, showing the phoenix print', 'ai'],
        ['images/phoenix-tee-black-back-concrete-flat.jpg', 'The black Phoenix Tee laid flat, back, showing the phoenix print', 'ai'],
        ['images/phoenix-tee-black-back-dark-flat.jpg', 'The black Phoenix Tee laid flat, back, showing the phoenix print', 'ai'],
        ['images/phoenix-tee-black-back-slate-flat.jpg', 'The black Phoenix Tee laid flat on a dark surface, back, showing the phoenix print', 'ai']
      ]
    } },
    { id: 'lotus-tee', stock: 4, fabric: '100% cotton', name: 'Lotus Tee', cat: 'T-shirts', price: 19.99, shape: 'tee', spec: 'Dense 260 GSM cotton · Small chest print',
    seoTitle: 'Lotus Printed T-Shirt UK · 260 GSM', seoDesc: 'White 260 GSM Lotus T-shirt from Acpanta with a small lotus print on the chest. Sizes S to L.',
    colors: [['White', '#f3f3f1']],
    badge: 'New', drop: 'New drop', care: 'label', sizes: SIZES,
    gallery: {
      'White': [
        ['images/lotus-tee-white-front-worn.jpg', 'The white Lotus Tee being worn, front, showing the lotus print on the chest', 'ai'],
        ['images/lotus-tee-white-chest-worn.jpg', 'The white Lotus Tee being worn, front', 'ai'],
        ['images/lotus-tee-white-dark-worn.jpg', 'The white Lotus Tee being worn, front', 'ai'],
        ['images/lotus-tee-white-side-worn.jpg', 'The white Lotus Tee being worn, side view', 'ai'],
        ['images/lotus-tee-white-standing-worn.jpg', 'The white Lotus Tee being worn, front, standing', 'ai'],
        ['images/lotus-tee-white-seated-worn.jpg', 'The white Lotus Tee being worn, seated', 'ai'],
        ['images/lotus-tee-white-dark-night-worn.jpg', 'The white Lotus Tee being worn, front, full length', 'ai']
      ]
    } },
    { id: 'richest-hoodie', stock: 4, fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', name: 'Richest Hoodie', cat: 'Hoodies', price: 34.99, shape: 'hood', spec: 'Dense 400 GSM cotton · Statement back print',
    seoTitle: 'Richest Back Print Hoodie UK · 400 GSM', seoDesc: 'Black 400 GSM Richest hoodie from Acpanta with the Richest print on the back. Sizes S to L.',
    colors: [['Black', '#1c1c1c']],
    badge: 'New', drop: 'New drop', care: 'label', sizes: SIZES,
    gallery: {
      'Black': [
        ['images/richest-hoodie-black-back-studio-worn.jpg', 'The black Richest Hoodie being worn, back, showing the Richest print', 'ai'],
        ['images/richest-hoodie-black-back-studio-flat.jpg', 'The black Richest Hoodie laid flat, back, showing the Richest print', 'ai']
      ]
    } },
    { id: 'gangster-hoodie', stock: 4, fabric: '100% cotton', sizeNote: 'Hoodies are Asian sizing: they run smaller than UK sizes. Check the size guide.', name: 'Gangster Hoodie', cat: 'Hoodies', price: 34.99, shape: 'hood', spec: 'Dense 400 GSM cotton · Statement back print',
    seoTitle: 'Gangster Back Print Hoodie UK · 400 GSM', seoDesc: 'Cream 400 GSM Gangster hoodie from Acpanta with the Gangster print on the back. Sizes S to L.',
    colors: [['Cream', '#ece4d2']],
    badge: 'New', drop: 'New drop', care: 'label', sizes: SIZES,
    gallery: {
      'Cream': [
        ['images/gangster-hoodie-cream-back-worn.jpg', 'The cream Gangster Hoodie being worn, back, showing the Gangster print', 'ai'],
        ['images/gangster-hoodie-cream-back-flat.jpg', 'The cream Gangster Hoodie laid flat, back, showing the Gangster print', 'ai'],
        ['images/gangster-hoodie-cream-front-worn.jpg', 'The cream Gangster Hoodie being worn, front', 'ai'],
        ['images/gangster-hoodie-cream-front-flat.jpg', 'The cream Gangster Hoodie laid flat, front', 'ai'],
        ['images/gangster-hoodie-cream-sleeve-worn.jpg', 'The cream Gangster Hoodie being worn, side view, G print on the sleeve', 'ai'],
        ['images/gangster-hoodie-cream-seated-worn.jpg', 'The cream Gangster Hoodie being worn, seated, G print on the sleeve', 'ai'],
        ['images/gangster-hoodie-cream-turn-worn.jpg', 'The cream Gangster Hoodie being worn, turned to the side, G print on the sleeve', 'ai'],
        ['images/gangster-hoodie-cream-sleeve-close-worn.jpg', 'The cream Gangster Hoodie being worn, side view, G print down the sleeve', 'ai']
      ]
    } },
  ];
  // Pieces marked hidden: true, and colours listed in hiddenColors, have no photo yet. They stay written down here,
  // but are cut out right here, so the shop, bag, checkout, feed and chat never see them. To bring one back, add its
  // photos and delete hidden: true (or the colour's name from hiddenColors).
  var WAITING = [];
  PRODUCTS = PRODUCTS.filter(function (p) {
    if (p.hidden) { WAITING.push(p.name); return false; }
    if (p.hiddenColors) p.colors = p.colors.filter(function (c) { if (p.hiddenColors.indexOf(c[0]) === -1) return true; WAITING.push(p.name + ' ' + c[0]); return false; });
    return p.colors.length > 0;
  });
  PRODUCTS.WAITING = WAITING;
  // UK delivery: £3.99, free when the clothing in the order comes to £34.99 or more (before discount codes)
  PRODUCTS.DELIVERY = { fee: 3.99, freeOver: 34.99 }; // free delivery from £34.99 (Anjan, 25 Dec 2026): one £34.99 hoodie ships free
  // THE STORY shown under every product page. Write it between the backticks (a blank line starts a new paragraph).
  // Leave it empty and the section stays hidden. To give one piece its own story, add  story: `...`  to that piece.
  PRODUCTS.STORY = ``;
  if (typeof module !== 'undefined' && module.exports) module.exports = PRODUCTS;
  else root.ACPANTA_PRODUCTS = PRODUCTS;
})(this);
