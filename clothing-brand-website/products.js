/* Acpanta product catalogue. Shared by the website (app.js) and the Stripe checkout function,
   so the price a customer pays always comes from this file, never from the browser.
   price: pounds (GBP). colors: [name, swatch hex, optional photo, photo description. variantLabel: 'Colour' (default) or e.g. 'Design'. details: optional list shown under 'Details'. why: optional note explaining the price. model: optional fit note, e.g. 'Model is 6ft 1in and wears L'. stock: 0 marks the whole product sold out. soldOut: optional list of sold-out sizes, e.g. ['L']. sizeStock: optional pieces left per size, e.g. { S: 4, M: 3, L: 6, XL: 0 } (shows 'M (3 left)' at 5 or fewer, 0 = sold out). stock: pieces in stock (update by hand as items sell).
   drop: optional label for pieces outside Batch 01 (e.g. 'New drop'); they don't count towards the 185. digital: true for gift cards (no delivery, no size). shape: drawing used for the product picture. print: 'logo' (small chest logo), 'graphic' (large front print) or none. */
(function (root) {
  var SIZES = ['S', 'M', 'L'];
  var BW = [['Black', '#1c1c1c'], ['White', '#f3f3f1']];
  var PRODUCTS = [
    { id: 'logo-tee', story: `The one you reach for first. The Logo Tee is where Acpanta starts: a small logo on the chest, nothing shouting, and a 260 GSM cotton body that holds its shape instead of clinging.

At £12.99 it's the easiest piece to start with. Wear it alone, under a hoodie, or all week.

It is part of Batch 01, which is 185 pieces in total across everything we make. When a size goes, it goes.`, seoTitle: 'Heavyweight Logo T-Shirt UK · 260 GSM', seoDesc: 'Heavyweight 260 GSM T-shirt with the Acpanta logo on the chest, in black or white. Sizes S to L.', name: 'Logo Tee', cat: 'T-shirts', price: 12.99, shape: 'tee', print: 'logo', spec: '260 GSM · Structured drape · Acpanta logo', colors: [['Black', '#1c1c1c', 'images/logo-tee-black.jpg', 'Model wearing the black Acpanta Logo Tee, logo on the chest'], ['White', '#f3f3f1', 'images/logo-tee-white-clean.jpg', 'White Acpanta Logo Tee laid flat, logo on the chest']], sizes: SIZES, stock: 100, badge: 'New' },
    { id: 'printed-tee', story: `Some days the logo is enough. Other days you want the front to say something. The Printed Tee carries the print across the chest, on a substantial-weight tee.

It's the tee to wear when you want the front to speak: unisex fit, take your usual size or use the size finder.

One of the 185 pieces in Batch 01.`, seoTitle: 'Printed T-Shirt UK · Substantial Weight', seoDesc: 'Substantial-weight printed T-shirt from Acpanta, with the print on the front.', name: 'Printed Tee', cat: 'T-shirts', price: 19.99, shape: 'tee', print: 'graphic', spec: 'Substantial weight · Printed front', colors: BW, sizes: SIZES, stock: 20 },
    { id: 'logo-hoodie', story: `This is the heaviest thing we make. 430 GSM is the number, and you notice it the moment you pick it up: thick, solid and warm without being stiff.

The Acpanta logo sits on the front and the hoodie does the rest. It's built for cold mornings, long walks and the days you don't want to think about what to wear.

Batch 01 is 185 pieces in total. This is the one to keep for years.`, seoTitle: 'Heavyweight Logo Hoodie UK · 430 GSM', seoDesc: 'Our heaviest piece: a 430 GSM heavyweight hoodie with the Acpanta logo.', name: 'Heavyweight Logo Hoodie', cat: 'Hoodies', price: 29.99, shape: 'hood', print: 'logo', spec: '430 GSM · Our heaviest piece · Acpanta logo', colors: BW, sizes: SIZES, stock: 20 },
    { id: 'boxy-hoodie', story: `A boxy cut, a 400 GSM cotton body and a drop that sits wide through the chest and shoulders. It's pre-shrunk and bio-washed, so it feels soft from the first wear, and it's finished to be burr-free and colour-fast.

Pick a back print, Light Up or Don't Look Back, or keep it plain. Same hoodie, three moods.

Heavy, but soft to wear. Part of Batch 01, 185 pieces in total.`, seoTitle: 'Heavyweight Boxy Hoodie UK · 400 GSM Cotton', seoDesc: '400 GSM heavyweight cotton hoodie in a boxy cut, with a back print or plain.', name: 'Boxy Hoodie', cat: 'Hoodies', price: 29.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print or plain', variantLabel: 'Design',
      colors: [
        ['Light Up', '#1c1c1c'],
        ["Don't Look Back", '#1c1c1c'],
        ['Plain', '#1c1c1c']
      ],
      details: ['Heavyweight cotton', 'Boxy fit', 'Pre-shrunk and bio-washed', 'Heavy, but soft to wear', 'Burr-free finish', 'Colour-fast, so it resists fading', 'Black'],
      sizes: SIZES, stock: 20 },
    { id: 'pleasures-hoodie', story: `Pleasures is a back print on our 400 GSM boxy hoodie. From the front it looks quiet. When you turn around, it says the rest.

Heavyweight cotton, a wide boxy cut and a soft finish, made to be worn on repeat. Take your usual size for the fit as shown.

Batch 01 is 185 pieces in total, so there won't be many of these.`, seoTitle: 'Pleasures Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Pleasures back print.', name: 'Pleasures Hoodie', cat: 'Hoodies', price: 29.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Pleasures', '#1c1c1c']], sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'dice-hoodie', story: `Roll it. The Dice hoodie puts its back print on a 400 GSM boxy cut: heavyweight cotton, wide through the shoulders, soft once it's on.

Wear it when you want the print behind you and the hoodie to feel plain and solid up front.

Batch 01 is 185 pieces in total. Once your size is gone, it's gone.`, seoTitle: 'Dice Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Dice back print.', name: 'Dice Hoodie', cat: 'Hoodies', price: 29.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Dice', '#1c1c1c']], sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'take-the-risk-hoodie', story: `Take the risk or lose the chance. That's the line on the back of this hoodie.

It's our 400 GSM boxy hoodie with the Take The Risk back print: heavyweight cotton, a roomy cut and a soft feel.

One of the 185 pieces in Batch 01.`, seoTitle: 'Take The Risk Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Take The Risk back print.', name: 'Take The Risk Hoodie', cat: 'Hoodies', price: 29.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Take The Risk', '#1c1c1c', 'images/take-the-risk-hoodie.jpg', 'Model wearing the black Take The Risk hoodie, back view with the dice and question mark print']], sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'plain-hoodie', story: `No print, no slogan, just weight. The Plain Hoodie is 430 GSM, our heaviest cloth, and it keeps its shape, so it works with anything and goes with everything in your wardrobe.

For when you want the hoodie to speak for itself. Black or white.

Part of Batch 01, 185 pieces in total.`, seoTitle: 'Plain Heavyweight Hoodie UK · 430 GSM', seoDesc: '430 GSM heavyweight plain hoodie, no print, in black or white. Sizes S to XL.', name: 'Plain Hoodie', cat: 'Hoodies', price: 29.99, shape: 'hood', spec: '430 GSM · Plain, no print', colors: [['Black', '#1c1c1c', 'images/plain-hoodie-black.jpg', 'Model wearing the black Acpanta Plain Hoodie, front view'], ['White', '#f3f3f1', 'images/plain-hoodie-white.jpg', 'Model wearing the white Acpanta Plain Hoodie, front view']], sizes: ['S', 'M', 'L', 'XL'], sizeStock: { S: 5, M: 5, L: 5, XL: 5 }, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'zip-hoodie', story: `A full zip, the Acpanta logo on the front and an easy way to throw something on over a tee. Open it for a layered look, zip it up when it gets cold.

At £15.99, it's the easiest way into the hoodies. Black or white, and one of the 185 pieces in Batch 01.`, seoTitle: 'Zip Hoodie UK · Full Zip with Logo', seoDesc: 'Full-zip hoodie with the Acpanta logo print.', name: 'Zip Hoodie', cat: 'Hoodies', price: 15.99, shape: 'zip', print: 'logo', spec: 'Full zip · Acpanta logo print', colors: [['Black', '#1c1c1c', 'images/zip-hoodie-black.jpg', 'Model wearing the black Acpanta Zip Hoodie, front view'], ['White', '#f3f3f1']], sizes: SIZES, stock: 20 },
    { id: 'sweatshirt', story: `The in-between piece. A 320 GSM sweatshirt with a soft, structured drape: lighter than the hoodies, still far from thin.

No hood to get in the way, so it sits clean under a jacket or on its own. For the days that are too warm for a hoodie and too cold for a tee.

Part of Batch 01, 185 pieces in total.`, seoTitle: 'Heavyweight Sweatshirt UK · 320 GSM', seoDesc: '320 GSM heavyweight sweatshirt with a soft, structured drape.', name: 'Heavyweight Sweatshirt', cat: 'Sweatshirts', price: 19.99, shape: 'sweat', spec: '320 GSM · Soft structured drape', colors: BW, sizes: SIZES, stock: 5 }
  ];
  // UK delivery: £3.99, free when the clothing in the order comes to £35 or more (before discount codes)
  PRODUCTS.DELIVERY = { fee: 3.99, freeOver: 35 };
  // THE STORY shown under every product page. Write it between the backticks (a blank line starts a new paragraph).
  // Leave it empty and the section stays hidden. To give one piece its own story, add  story: `...`  to that piece.
  PRODUCTS.STORY = ``;
  if (typeof module !== 'undefined' && module.exports) module.exports = PRODUCTS;
  else root.ACPANTA_PRODUCTS = PRODUCTS;
})(this);
