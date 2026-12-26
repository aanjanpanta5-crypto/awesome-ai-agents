/* Acpanta customer reviews.
   Anyone can send a review through the form on the home page. Add only reviews that
   were really sent by a person, word for word. Never write a review yourself or for
   someone else, and never remove a bad review just because it is bad: UK law
   (DMCC Act 2024) bans fake reviews and hiding negative ones. Remove only spam, abuse,
   or anything unlawful.
   Mark verified: true ONLY after finding their order in the Stripe Dashboard (Payments)
   and checking the name and product match. No match: leave verified out (no tick).

   Example (copy, then fill in from a real customer):
   { name: 'Sam T.', product: 'Boxy Hoodie', rating: 5, date: '2026-12-01',
     text: 'What the customer actually wrote.', verified: true }

   name:     first name and initial only (keeps customers' privacy)
   rating:   1 to 5
   date:     the date they sent it, YYYY-MM-DD
   how:      what they told us in the form, word for word: 'I bought it', 'I was given it by Acpanta' or 'I tried it on or wore it'
               (shown next to unverified reviews, so readers know how the person knows the piece)
   verified: true only after you've matched it to a real order (leave it out otherwise)
   photo:    optional photo the customer sent with the review, e.g. 'images/review-sam.jpg'. Real customer photos only, never AI.
   photoOk:  true only if they ticked the photo permission box. Without it the photo stays hidden.
   photoAlt: optional short description of the photo
   gifted:   true when Acpanta gave the piece for free (also shown automatically when how is
               'I was given it by Acpanta'). Shows a "Gifted by Acpanta" label, as UK law expects.
   connection: 'Family of the founder' (or 'Friend of the founder') when the reviewer is close to Anjan. Shows as a label.
               Always add it: UK law expects readers to be told.
   reply:    optional reply from Anjan, shown under the review. Only add it once Anjan has approved
               the exact words. replyDate: 'YYYY-MM-DD' (optional). replyBy: defaults to 'Anjan, founder'.

   Example of a gifted review with a reply (copy, then fill in with the customer's exact words):
   { name: 'First name I.', product: 'Product name', rating: 5, date: 'YYYY-MM-DD', size: 'M', height: 'their height',
     text: 'What the customer actually wrote.', gifted: true,
     reply: 'Anjan\'s approved reply, word for word.', replyDate: 'YYYY-MM-DD' } */
(function (root) {
  var REVIEWS = [
    // Sam's gifted review: exact consented words, approved by Anjan on 23 Dec 2026 (via Muse in Jetpost). Keep the spelling as Sam wrote it.
    { name: 'Sam', product: 'Zip Hoodie', rating: 5, size: 'M', height: '175 cm',
      text: 'Quality is banging smoth soft feels so premium', gifted: true },
    // Both sent through the review form on 25 Dec 2026, word for word. Anjan confirmed on 26 Dec 2026 that both bought directly from him (not through the website), so no Stripe order and no Verified buyer tick.
    { name: 'Chadani K.', product: 'Reborn Tee', rating: 5, date: '2026-12-25', size: 'M', height: '5.6ft', how: 'I bought it', connection: 'Family of the founder',
      text: 'I bought from here quality is very good and I will highly recommend it' },
    { name: 'Madhav A.', product: 'Boxy Hoodie', rating: 5, date: '2026-12-25', size: 'M', height: '6 feet', how: 'I bought it', connection: 'Family of the founder',
      text: 'Good quality 100% cotton tshirt so soft to wear' }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = REVIEWS;
  else root.ACPANTA_REVIEWS = REVIEWS;
})(this);
