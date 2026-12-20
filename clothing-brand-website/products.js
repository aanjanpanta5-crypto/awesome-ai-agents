/* Acpanta product catalogue. Shared by the website (app.js) and the Stripe checkout function,
   so the price a customer pays always comes from this file, never from the browser.
   price: pounds (GBP). colors: [name, swatch hex, optional photo, photo description. variantLabel: 'Colour' (default) or e.g. 'Design'. details: optional list shown under 'Details'. why: optional note explaining the price. model: optional fit note, e.g. 'Model is 6ft 1in and wears L'. stock: 0 marks the whole product sold out. soldOut: optional list of sold-out sizes, e.g. ['L']. sizeStock: optional pieces left per size, e.g. { S: 4, M: 3, L: 6, XL: 0 } (shows 'M (3 left)' at 5 or fewer, 0 = sold out). stock: pieces in stock (update by hand as items sell).
   drop: optional label for pieces outside Batch 01 (e.g. 'New drop'); they don't count towards the 185. digital: true for gift cards (no delivery, no size). shape: drawing used for the product picture. print: 'logo' (small chest logo), 'graphic' (large front print) or none. */
(function (root) {
  var SIZES = ['S', 'M', 'L'];
  var BW = [['Black', '#1c1c1c'], ['White', '#f3f3f1']];
  var PRODUCTS = [
    { id: 'logo-tee', seoTitle: 'Heavyweight Logo T-Shirt UK · 260 GSM', seoDesc: 'Heavyweight 260 GSM T-shirt with the Acpanta logo on the chest, in black or white. Sizes S to L.', name: 'Logo Tee', cat: 'T-shirts', price: 12.99, shape: 'tee', print: 'logo', spec: '260 GSM · Structured drape · Acpanta logo', colors: [['Black', '#1c1c1c', 'images/logo-tee-black.jpg', 'Model wearing the black Acpanta Logo Tee, logo on the chest'], ['White', '#f3f3f1', 'images/logo-tee-white-clean.jpg', 'White Acpanta Logo Tee laid flat, logo on the chest']], sizes: SIZES, stock: 100, badge: 'New' },
    { id: 'printed-tee', seoTitle: 'Printed T-Shirt UK · Substantial Weight', seoDesc: 'Substantial-weight printed T-shirt from Acpanta, with the print on the front.', name: 'Printed Tee', cat: 'T-shirts', price: 19.99, shape: 'tee', print: 'graphic', spec: 'Substantial weight · Printed front', colors: BW, sizes: SIZES, stock: 20 },
    { id: 'logo-hoodie', seoTitle: 'Heavyweight Logo Hoodie UK · 430 GSM', seoDesc: 'Our heaviest piece: a 430 GSM heavyweight hoodie with the Acpanta logo.', name: 'Heavyweight Logo Hoodie', cat: 'Hoodies', price: 29.99, shape: 'hood', print: 'logo', spec: '430 GSM · Our heaviest piece · Acpanta logo', colors: BW, sizes: SIZES, stock: 20 },
    { id: 'boxy-hoodie', seoTitle: 'Heavyweight Boxy Hoodie UK · 400 GSM Cotton', seoDesc: '400 GSM heavyweight cotton hoodie in a boxy cut, with a back print or plain.', name: 'Boxy Hoodie', cat: 'Hoodies', price: 29.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print or plain', variantLabel: 'Design',
      colors: [
        ['Light Up', '#1c1c1c'],
        ["Don't Look Back", '#1c1c1c'],
        ['Plain', '#1c1c1c']
      ],
      details: ['Heavyweight cotton', 'Boxy fit', 'Pre-shrunk and bio-washed', 'Heavy, but soft to wear', 'Burr-free finish', 'Colour-fast, so it resists fading', 'Black'],
      sizes: SIZES, stock: 20 },
    { id: 'pleasures-hoodie', seoTitle: 'Pleasures Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Pleasures back print.', name: 'Pleasures Hoodie', cat: 'Hoodies', price: 29.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Pleasures', '#1c1c1c']], sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'dice-hoodie', seoTitle: 'Dice Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Dice back print.', name: 'Dice Hoodie', cat: 'Hoodies', price: 29.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Dice', '#1c1c1c']], sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'take-the-risk-hoodie', seoTitle: 'Take The Risk Heavyweight Boxy Hoodie UK · 400 GSM', seoDesc: '400 GSM heavyweight cotton boxy hoodie with the Take The Risk back print.', name: 'Take The Risk Hoodie', cat: 'Hoodies', price: 29.99, shape: 'boxy', spec: '400 GSM cotton · Boxy cut · Back print', variantLabel: 'Design', colors: [['Take The Risk', '#1c1c1c', 'images/take-the-risk-hoodie.jpg', 'Model wearing the black Take The Risk hoodie, back view with the dice and question mark print']], sizes: SIZES, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'plain-hoodie', seoTitle: 'Plain Heavyweight Hoodie UK · 430 GSM', seoDesc: '430 GSM heavyweight plain hoodie, no print, in black or white. Sizes S to XL.', name: 'Plain Hoodie', cat: 'Hoodies', price: 29.99, shape: 'hood', spec: '430 GSM · Plain, no print', colors: [['Black', '#1c1c1c', 'images/plain-hoodie-black.jpg', 'Model wearing the black Acpanta Plain Hoodie, front view'], ['White', '#f3f3f1', 'images/plain-hoodie-white.jpg', 'Model wearing the white Acpanta Plain Hoodie, front view']], sizes: ['S', 'M', 'L', 'XL'], sizeStock: { S: 5, M: 5, L: 5, XL: 5 }, stock: 20, badge: 'New', drop: 'New drop' },
    { id: 'zip-hoodie', seoTitle: 'Zip Hoodie UK · Full Zip with Logo', seoDesc: 'Full-zip hoodie with the Acpanta logo print.', name: 'Zip Hoodie', cat: 'Hoodies', price: 15.99, shape: 'zip', print: 'logo', spec: 'Full zip · Acpanta logo print', colors: [['Black', '#1c1c1c', 'images/zip-hoodie-black.jpg', 'Model wearing the black Acpanta Zip Hoodie, front view'], ['White', '#f3f3f1']], sizes: SIZES, stock: 20 },
    { id: 'sweatshirt', seoTitle: 'Heavyweight Sweatshirt UK · 320 GSM', seoDesc: '320 GSM heavyweight sweatshirt with a soft, structured drape.', name: 'Heavyweight Sweatshirt', cat: 'Sweatshirts', price: 19.99, shape: 'sweat', spec: '320 GSM · Soft structured drape', colors: BW, sizes: SIZES, stock: 5 }
  ];
  // UK delivery: £3.99, free when the clothing in the order comes to £35 or more (before discount codes)
  PRODUCTS.DELIVERY = { fee: 3.99, freeOver: 35 };
  // THE STORY shown under every product page. Write it between the backticks (a blank line starts a new paragraph).
  // Leave it empty and the section stays hidden. To give one piece its own story, add  story: `...`  to that piece.
  PRODUCTS.STORY = ``;
  if (typeof module !== 'undefined' && module.exports) module.exports = PRODUCTS;
  else root.ACPANTA_PRODUCTS = PRODUCTS;
})(this);
