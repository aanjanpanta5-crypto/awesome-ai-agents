/* Acpanta product catalogue. Shared by the website (app.js) and the Stripe checkout function,
   so the price a customer pays always comes from this file, never from the browser.
   price: pounds (GBP). colors: [name, swatch hex, optional photo, photo description. variantLabel: 'Colour' (default) or e.g. 'Design'. details: optional list shown under 'Details'. why: optional note explaining the price. model: optional fit note, only if a person ever wears the piece in a photo (not needed now: Anjan's photos are product-only, laid flat or on a hanger). fabric: optional composition, e.g. '100% cotton' (shown on the product page and to Google only when filled in). stock: 0 marks the whole product sold out. soldOut: optional list of sold-out sizes, e.g. ['L']. sizeStock: optional pieces left per size, e.g. { S: 4, M: 3, L: 6, XL: 0 } (shows 'M (3 left)' at 5 or fewer, 0 = sold out). stock: pieces in stock (update by hand as items sell).
   drop: optional label for pieces outside Batch 01 (e.g. 'New drop'); they don't count towards the 185. digital: true for gift cards (no delivery, no size). shape: drawing used for the product picture. print: 'logo' (small chest logo), 'graphic' (large front print) or none.
   gallery: optional extra shoot photos for a colour, shown after its main photo on the product page, in this order: back, fabric close-up, logo or print close-up, inside label. Each is [photo, what the photo shows].
   An AI-made picture gets 'ai' as a third item: [photo, description, 'ai']. Nothing on the page says so (Anjan's choice), but it stays out of Google's product data, and its file keeps the AI tag Google Shopping asks for.
   Shoot photos are product-only (laid flat or on a hanger, no model). docs/PHOTOS.md lists every file name and description, ready to copy.
   Make each photo with tools/prepare-photos.sh, e.g. gallery: { Black: [['images/printed-tee-black-back.jpg', 'Back of the black Printed Tee'], ['images/printed-tee-black-fabric.jpg', 'Close-up of the black Printed Tee fabric']] } 
   noSizeFinder: true hides 'Find my size' (it only knows chest sizes). care: 'label' shows just 'Always check the care label' until the real care steps are written down. */
(function (root) {
  var SIZES = ['S', 'M', 'L'];
  var BW = [['Black', '#1c1c1c'], ['White', '#f3f3f1']];
  var PRODUCTS = [
    { id: 'logo-tee', story: `Sam had watched the same market for two years. Every morning Sam made a list, every evening Sam said tomorrow. The list got longer. The account stayed small.

One Monday Sam stopped planning and placed the first small trade they'd been afraid of. It lost. They placed the next one anyway. By spring they had something they'd never had before: experience, and proof that they could stand it.

The chance doesn't come back with the same price tag. Take it small, take it early, and keep going.

Logo Tee: 260 GSM, structured drape, the Acpanta logo on the chest. Start here.`, seoTitle: 'Heavyweight Logo T-Shirt UK · 260 GSM', seoDesc: 'Heavyweight 260 GSM T-shirt with the Acpanta logo on the chest, in black or white. Sizes S to L.', name: 'Logo Tee', cat: 'T-shirts', price: 15.99, shape: 'tee', print: 'logo', spec: '260 GSM · Structured drape · Acpanta logo', colors: [['Black', '#1c1c1c'], ['White', '#f3f3f1', 'images/logo-tee-white-clean.jpg', 'White Acpanta Logo Tee laid flat, logo on the chest']], gallery: { Black: [['images/logo-tee-black-flat.jpg', 'The black Logo Tee laid flat, logo on the chest', 'ai'], ['images/logo-tee-black-front-worn.jpg', 'The black Logo Tee being worn, front, logo on the chest', 'ai'], ['images/logo-tee-black-worn.jpg', 'The black Logo Tee being worn, logo on the chest', 'ai'], ['images/logo-tee-black-side-worn.jpg', 'The black Logo Tee being worn, side view', 'ai'], ['images/logo-tee-black-back-worn.jpg', 'The black Logo Tee being worn, back view', 'ai'], ['images/logo-tee-black-smile-worn.jpg', 'The black Logo Tee being worn, front, logo on the chest', 'ai'], ['images/logo-tee-black-arms-crossed-worn.jpg', 'The black Logo Tee being worn, arms crossed, logo on the chest', 'ai'], ['images/logo-tee-black-straight-worn.jpg', 'The black Logo Tee being worn, front, logo on the chest', 'ai'], ['images/logo-tee-black-logo-close-up.jpg', 'Close-up of the Acpanta logo on the black Logo Tee', 'ai'], ['images/logo-tee-black-flat-grey.jpg', 'The black Logo Tee laid flat on a grey surface, logo on the chest', 'ai'], ['images/logo-tee-black-flat-wood.jpg', 'The black Logo Tee laid flat on wood, logo on the chest', 'ai']], White: [['images/logo-tee-white-worn.jpg', 'The white Logo Tee being worn, logo on the chest', 'ai'], ['images/logo-tee-white-front-worn.jpg', 'The white Logo Tee being worn, front, logo on the chest', 'ai'], ['images/logo-tee-white-back-worn.jpg', 'The white Logo Tee being worn, back view', 'ai'], ['images/logo-tee-white-flat-front.jpg', 'The white Logo Tee laid flat, logo on the chest', 'ai'], ['images/logo-tee-white-flat-oak.jpg', 'The white Logo Tee laid flat on oak, logo on the chest', 'ai'], ['images/logo-tee-white-flat-linen.jpg', 'The white Logo Tee laid flat on linen, logo on the chest', 'ai']] }, sizes: SIZES, stock: 100, badge: 'New' },
    { id: 'printed-tee', story: `Maya wrote the rules on a sticky note and never broke them: small size, clear exit, no revenge trades. Everyone said Maya was too careful, and Maya let them talk.

Then one day the setup Maya had waited a whole month for appeared, exactly as drawn. Everyone else was looking the other way. Maya took it.

Patience is not the same as hiding. The trader who waits and then acts beats the one who only ever watches.

Printed Tee: substantial weight, print on the front, for the days you want it said out loud.`, seoTitle: 'Printed T-Shirt UK · Substantial Weight', seoDesc: 'Substantial-weight printed T-shirt from Acpanta, with the print on the front.', name: 'Printed Tee', cat: 'T-shirts', price: 19.99, shape: 'tee', print: 'graphic', spec: 'Substantial weight · Printed front', colors: BW, sizes: SIZES, stock: 20 },
    { id: 'logo-hoodie', story: `Arjun lost three trades in a row on a cold Tuesday and almost closed the screen for good. Instead Arjun did something simple: put on the heaviest hoodie in the house, made tea, and wrote down what had actually gone wrong.

Not the market. Arjun. Entered too early, ignored the stop, chased.

Arjun fixed the one thing. The next week looked different. The comeback usually starts with the boring decision to stay in the room.

Heavyweight Logo Hoodie: 430 GSM, our heaviest piece, for the long cold days.`, seoTitle: 'Heavyweight Logo Hoodie UK · 430 GSM', seoDesc: 'Our heaviest piece: a 430 GSM heavyweight hoodie with the Acpanta logo.', name: 'Heavyweight Logo Hoodie', cat: 'Hoodies', price: 34.99, shape: 'hood', print: 'logo', spec: '430 GSM · Our heaviest piece · Acpanta logo', colors: BW, sizes: SIZES, stock: 20 },
    { id: 'boxy-hoodie', story: `Leo kept two versions of the same person: the one who planned, and the one who did. The planner was brilliant. The doer was nowhere.

So Leo made one rule: act on the plan within sixty seconds, or delete it. It felt reckless for a week. Then it felt like momentum.

Most chances aren't lost to a bad decision. They're lost to a long pause. Close the gap between knowing and doing.

Boxy Hoodie: 400 GSM cotton, boxy cut, pre-shrunk and bio-washed. Choose Light Up, Don't Look Back, or plain.`, seoTitle: 'Heavyweight Boxy Hoodie UK · 400 GSM Cotton', seoDesc: '400 GSM heavyweight cotton hoodie in a boxy cut, with a back print or plain.', name: 'Boxy Hoodie', cat: 'Hoodies', price: 34.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print or plain', variantLabel: 'Design',
      colors: [
        ['Light Up', '#1c1c1c'],
        ["Don't Look Back", '#1c1c1c'],
        ['Plain', '#1c1c1c']
      ],
      details: ['Heavyweight cotton', 'Boxy fit', 'Pre-shrunk and bio-washed', 'Heavy, but soft to wear', 'Burr-free finish', 'Colour-fast, so it resists fading', 'Black'],
      sizes: SIZES, stock: 20 },
    { id: 'pleasures-hoodie', story: `Nia traded all week and never once treated themself to anything. Every win went straight back into the account, every Friday felt like another Monday.

A mentor said one thing to Nia: the work is for a life, not instead of one. So with the next profit, Nia spent a slice on something long wanted, and went back to work lighter.

Discipline and reward belong together. Earn it, enjoy it, repeat it.

Pleasures Hoodie: 400 GSM cotton, boxy cut, back print. A reminder to enjoy the climb.`, seoTitle: 'Pleasures Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Pleasures back print.', name: 'Pleasures Hoodie', cat: 'Hoodies', price: 34.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Pleasures', '#1c1c1c']], gallery: { 'Pleasures': [['images/pleasures-hoodie-back-worn.jpg', 'The Pleasures Hoodie being worn, back, showing the Pleasures print', 'ai']] }, sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'dice-hoodie', story: `Kabir loved the thrill. Big size, no stop, hope doing the work. Two wins in a row felt invincible. Then most of it was gone in one afternoon.

That evening Kabir set a rule that changed everything: the risk on any single trade could never be more than Kabir was happy to lose.

Taking a chance isn't throwing the dice blindly. It's choosing a bet you can survive and then letting it play out.

Dice Hoodie: 400 GSM cotton, boxy cut, back print. Smart risk, not blind luck.`, seoTitle: 'Dice Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Dice back print.', name: 'Dice Hoodie', cat: 'Hoodies', price: 34.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Dice', '#1c1c1c']], sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'take-the-risk-hoodie', story: `Rin had the idea for months. A small brand, a few pieces, a website. Every time Rin opened the page to start, there was a reason to close it. Not ready. Not enough money. Not the right time.

A year later Rin saw someone else selling almost exactly what had been pictured, and the only difference between them was that the other person had started.

You won't feel ready. Nobody does. Take the risk, or lose the chance.

Take The Risk Hoodie: 400 GSM cotton, boxy cut, with the Take The Risk back print.`, seoTitle: 'Take The Risk Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Take The Risk back print.', name: 'Take The Risk Hoodie', cat: 'Hoodies', price: 34.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Take The Risk', '#1c1c1c']], gallery: { 'Take The Risk': [['images/take-the-risk-hoodie-back-worn.jpg', 'The Take The Risk Hoodie being worn, back, showing the Take The Risk print', 'ai'], ['images/take-the-risk-hoodie-back-print-worn.jpg', 'The Take The Risk Hoodie being worn, back, the Take The Risk print up close', 'ai'], ['images/take-the-risk-hoodie-back-full-worn.jpg', 'The Take The Risk Hoodie being worn, full back view', 'ai'], ['images/take-the-risk-hoodie-print-close-up.jpg', 'Close-up of the Take The Risk print on the back of the hoodie', 'ai']] }, sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'plain-hoodie', story: `Omar didn't need a slogan on the chest. Omar needed quiet. Screens off at six, the same walk every evening, the same plain hoodie on the hook by the door.

Those were the days Omar made the best decisions: no noise, no panic, nothing to prove to anyone.

Sometimes the edge isn't a new strategy. It's a calm mind and a routine you keep.

Plain Hoodie: 430 GSM, no print, nothing but weight. For the days you work in silence.`, seoTitle: 'Plain Heavyweight Hoodie UK · 430 GSM', seoDesc: '430 GSM heavyweight plain hoodie, no print, in black or white. Sizes S to XL.', name: 'Plain Hoodie', cat: 'Hoodies', price: 34.99, shape: 'hood', spec: '430 GSM · Plain, no print', colors: [['Black', '#1c1c1c'], ['White', '#f3f3f1']], gallery: { Black: [['images/plain-hoodie-black-front-worn.jpg', 'The black Plain Hoodie being worn, front', 'ai'], ['images/plain-hoodie-black-back-worn.jpg', 'The black Plain Hoodie being worn, back', 'ai'], ['images/plain-hoodie-black-smile-worn.jpg', 'The black Plain Hoodie being worn, front, hood down', 'ai'], ['images/plain-hoodie-black-close-worn.jpg', 'The black Plain Hoodie being worn, close up of the front', 'ai'], ['images/plain-hoodie-black-straight-worn.jpg', 'The black Plain Hoodie being worn, front, drawstrings and pocket', 'ai']] }, sizes: ['S', 'M', 'L', 'XL'], sizeStock: { S: 5, M: 5, L: 5, XL: 5 }, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'zip-hoodie', story: `Tara's job was fast and the mornings were faster. Zip up, out the door, no time to overthink. Tara learned to treat decisions the same way: quick to start, quick to correct.

Tara's trades weren't always right. But Tara never sat frozen, and a small wrong move fixed in a minute cost far less than a perfect one never made.

Start before you feel ready. Adjust on the move.

Zip Hoodie: full zip, no logo. Easy on, easy off, ready to go.`, seoTitle: 'Zip Hoodie UK · Full Zip, No Logo', seoDesc: 'Full-zip hoodie with no logo.', name: 'Zip Hoodie', cat: 'Hoodies', price: 20.99, shape: 'zip', spec: 'Full zip · No logo', colors: [['Black', '#1c1c1c'], ['White', '#f3f3f1']], sizes: SIZES, stock: 20,
    gallery: { Black: [['images/zip-hoodie-black-front-worn.jpg','The black Zip Hoodie being worn, open, front, hood up','ai'], ['images/zip-hoodie-black-full-worn.jpg','The black Zip Hoodie being worn, open, hood up, full length','ai'], ['images/zip-hoodie-black-back-worn.jpg','The black Zip Hoodie being worn, back, hood up','ai'], ['images/zip-hoodie-black-hood-down-worn.jpg','The black Zip Hoodie being worn, open, hood down','ai'], ['images/zip-hoodie-black-hood-up-straight-worn.jpg','The black Zip Hoodie being worn, open, front, hood up','ai'], ['images/zip-hoodie-black-hood-up-hands-worn.jpg','The black Zip Hoodie being worn, open, hood up, hands in pockets','ai'], ['images/zip-hoodie-black-three-quarter-worn.jpg','The black Zip Hoodie being worn, open, turned to the side, hood up','ai']] } },
    { id: 'sweatshirt', story: `Ben worked through every market cycle with the same steady habit: small, repeated, unglamorous. No big calls, no heroic days.

Ben's friends chased the loud wins and burned out. Ben kept showing up in the in-between, and after a few years the quiet compounding had done what the noise never could.

Consistency isn't exciting, and it works anyway. The chance is usually hidden inside the routine.

Heavyweight Sweatshirt: 320 GSM, soft structured drape, for the steady days.`, seoTitle: 'Heavyweight Sweatshirt UK · 320 GSM', seoDesc: '320 GSM heavyweight sweatshirt with a soft, structured drape.', name: 'Heavyweight Sweatshirt', cat: 'Sweatshirts', price: 24.99, shape: 'sweat', spec: '320 GSM · Soft structured drape', colors: BW, gallery: { Black: [['images/sweatshirt-black-front-worn.jpg', 'The black Heavyweight Sweatshirt being worn, front', 'ai'], ['images/sweatshirt-black-back-worn.jpg', 'The black Heavyweight Sweatshirt being worn, back', 'ai'], ['images/sweatshirt-black-back-close-worn.jpg', 'The black Heavyweight Sweatshirt being worn, back, close up', 'ai'], ['images/sweatshirt-black-side-worn.jpg', 'The black Heavyweight Sweatshirt being worn, side view', 'ai'], ['images/sweatshirt-black-side-turn-worn.jpg', 'The black Heavyweight Sweatshirt being worn, side view, turned', 'ai']] }, sizes: SIZES, stock: 5 },
    { id: 'boxy-jeans', name: 'Boxy Fit Jeans', cat: 'Jeans', price: 19.99, shape: 'pant', spec: 'Boxy fit · Sizes 29 to 32', seoTitle: 'Boxy Fit Jeans UK · Sizes 29 to 32', seoDesc: 'Boxy fit jeans from Acpanta, in sizes 29 to 32.', colors: [['Blue', '#5f84ad']], sizes: ['29', '30', '31', '32'], badge: 'New', drop: 'New drop', noSizeFinder: true, care: 'label', details: ['Boxy fit'],
    gallery: { Blue: [['images/jeans-boxy-fit-1.jpg', 'Boxy fit jeans in a mid blue wash, worn with a white T-shirt', 'ai'], ['images/jeans-boxy-fit-2.jpg', 'Boxy fit jeans in a light blue wash, worn with a black T-shirt', 'ai']] } },
  ];
  // UK delivery: £3.99, free when the clothing in the order comes to £35 or more (before discount codes)
  PRODUCTS.DELIVERY = { fee: 3.99, freeOver: 35 };
  // THE STORY shown under every product page. Write it between the backticks (a blank line starts a new paragraph).
  // Leave it empty and the section stays hidden. To give one piece its own story, add  story: `...`  to that piece.
  PRODUCTS.STORY = ``;
  if (typeof module !== 'undefined' && module.exports) module.exports = PRODUCTS;
  else root.ACPANTA_PRODUCTS = PRODUCTS;
})(this);
