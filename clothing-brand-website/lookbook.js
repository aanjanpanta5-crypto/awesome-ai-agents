/* "Worn by customers": real customers wearing Acpanta, shown on the home page.
   ONLY add photos you have permission to use. Put the photo in images/lookbook/ and add a line below.

   Example:
   { photo: 'images/lookbook/sam.jpg', name: 'Sam', height: "6'1\"", size: 'L', product: 'boxy-hoodie', permission: true },

   height: as the customer told you, e.g. "5'10\"" or '178 cm'
   size: the size they're wearing
   product: the product id from products.js (logo-tee, printed-tee, logo-hoodie, boxy-hoodie, zip-hoodie, sweatshirt)
   permission: true only once they've agreed to be on the website
   The section stays hidden until at least one photo is added. */
(function (root) {
  var LOOKBOOK = [
  ];
  root.ACPANTA_LOOKBOOK = LOOKBOOK;
})(this);
