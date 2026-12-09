/* No Black Boxes: script for the Donate page.
   It follows what the visitor chooses, moves the page on to step 2, and rewrites four things on the page:
   the sentence under "Your gift", the Gift Aid sentence, the bank transfer lines, and the card button.
   When the visitor presses "Continue", the details they typed are sent to the Foundation's JotForm. */

/* ---- CARD PAYMENT LINKS -------------------------------------------------
   Paste each Stripe payment link between the quotes, next to its amount.
   "other" is the link where the donor types the amount (used for the course).
   While a link is empty, the card button for that amount opens the "other" link instead,
   where the donor types the amount themselves. */
const CARD_LINKS = {
  15:    'https://buy.stripe.com/3cI5kFfcT8R245gdk04Rq00',   // the ears
  25:    'https://buy.stripe.com/cNicN7fcT7MY59k5Ry4Rq01',   // the eyes
  55:    'https://buy.stripe.com/5kQ8wR4yfaZadFQcfW4Rq02',   // the midbrain (called "the brain" in Stripe)
  120:   'https://buy.stripe.com/3cIaEZggX3wIeJU4Nu4Rq03',   // the spine
  175:   '',                                                 // a tutor for one participant (link still to be made)
  350:   '',                                                 // a place on a course   (link still to be made)
  750:   '',                                                 // a whole robot         (link still to be made)
  2250:  '',                                                 // a classroom set       (link still to be made)
  other: 'https://buy.stripe.com/4gM00ld4L0kwatE4Nu4Rq07'    // the course: the donor types the amount
};

(function () {
  const pounds = n => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const el = id => document.getElementById(id);
  const other = el('otheramount');

  /* Reads the page and returns the current choice: the amount, what it is for, and the payment reference. */
  function choice() {
    const card = document.querySelector('input[name=gift]:checked');
    if (!card) return null;
    const typed = card.value === 'other';
    const amount = typed ? parseFloat(other.value) : parseFloat(card.value);
    return { amount: amount > 0 ? amount : 0, typed: typed, what: card.dataset.for, ref: card.dataset.ref };
  }

  /* Rewrites the page to match the current choice. Runs after every click or keystroke. */
  function update() {
    const c = choice();
    const company = document.querySelector('input[name=who]:checked').value === 'company';
    /* Gift Aid starts with neither answer chosen, so "aidPick" can be empty */
    const aidPick = document.querySelector('input[name=aid]:checked');
    const aid = !!aidPick && aidPick.value === 'yes';
    /* a personal donor must pick one of the two Gift Aid answers; a company is not asked */
    document.querySelectorAll('input[name=aid]').forEach(i => { i.required = !company; });

    /* a company cannot use Gift Aid, so that block is swapped for a short note */
    el('giftaid').hidden = company;
    el('companynote').hidden = !company;

    /* the home address is only asked for when Gift Aid is claimed; then name, address and postcode become compulsory */
    const claim = aid && !company;
    el('address').hidden = !claim;
    ['f_first', 'f_last', 'f_addr1', 'f_post'].forEach(id => { el(id).required = claim; });
    el('detailshint').textContent = claim
      ? 'To claim Gift Aid we need your full name and home address.'
      : 'Optional. Leave your email if you would like us to thank you and confirm your gift.';

    if (!c) return;   // nothing chosen yet: leave the opening text as it is

    /* 1. the sentence under "Your gift" */
    el('summary').textContent = c.amount
      ? 'You are giving ' + pounds(c.amount) + ' for ' + c.what + '.'
      : 'Type the amount you would like to give to the course.';

    /* 2. the Gift Aid sentence: 25% on top */
    el('giftaidline').textContent = c.amount
      ? 'Your donation of ' + pounds(c.amount) + ' becomes ' + pounds(c.amount * 1.25) + ' with Gift Aid, at no extra cost to you.'
      : 'If you pay UK tax, Gift Aid adds 25% to your donation at no extra cost to you.';

    /* 3. the bank transfer lines */
    el('bankamount').textContent = c.amount ? pounds(c.amount) : 'Your choice';
    el('bankref').textContent = c.ref;
    el('bankamount').classList.toggle('set', !!c.amount);
    el('bankref').classList.add('set');

    /* 4. the card button: shown only if a payment link exists for this amount */
    const link = c.typed ? CARD_LINKS.other : (CARD_LINKS[c.amount] || CARD_LINKS.other);
    el('cardpanel').hidden = !link;
    if (link) {
      el('cardbutton').href = link;
      el('cardbutton').textContent = c.amount ? 'Give ' + pounds(c.amount) + ' by card' : 'Give by card';
    }
  }

  document.querySelectorAll('input[name=gift], input[name=who], input[name=aid]').forEach(i => i.addEventListener('change', update));

  /* After a card is chosen, the page moves down to step 2 ("Your gift").
     The course card is the exception: there the cursor goes into the amount box first,
     and the page moves on once an amount has been typed (on Enter, or on leaving the box). */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;   // some people switch animations off
  const toStep2 = () => el('gift').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  document.querySelectorAll('input[name=gift]').forEach(i => i.addEventListener('change', () => {
    if (i.value === 'other') other.focus(); else toStep2();
  }));
  other.addEventListener('change', () => { if (parseFloat(other.value) > 0) toStep2(); });
  other.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); other.blur(); } });
  /* typing an amount also chooses the course card */
  other.addEventListener('input', () => { document.querySelector('#course input[type=radio]').checked = true; update(); });
  other.addEventListener('focus', () => { document.querySelector('#course input[type=radio]').checked = true; update(); });

  /* THE "CONTINUE" BUTTON
     If the visitor typed any details, or claimed Gift Aid, they are sent to the Foundation's JotForm
     (the browser has already checked that the compulsory boxes are filled). The page then moves to step 3.
     If nothing was typed there is nothing to send, so the page just moves on. */
  el('details').addEventListener('submit', e => {
    const c = choice();
    const company = document.querySelector('input[name=who]:checked').value === 'company';
    const aidPick = document.querySelector('input[name=aid]:checked');
    const claim = !company && !!aidPick && aidPick.value === 'yes';
    const typed = ['f_email', 'f_first', 'f_last'].some(id => el(id).value.trim());
    if (!c || !c.amount) {            // no amount yet: go back to step 1
      e.preventDefault(); el('kit').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); return;
    }
    if (typed || claim) {
      el('f_amount').value = c.amount;
      el('f_what').value = c.what;
      el('f_who').value = company ? 'Company' : 'Personal';
      el('f_aid').value = claim ? 'Yes' : 'No';
      el('f_updates').value = el('noupdates').checked ? 'No' : 'Yes';   // ticking the box means "do not email me"
      el('sent').hidden = false;      // the form now goes to JotForm, inside the invisible frame
    } else {
      e.preventDefault();
    }
    el('how').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  });

  /* arriving from the "Fund the course" button (address ends in #course): choose that card */
  if (location.hash === '#course') document.querySelector('#course input[type=radio]').checked = true;
  update();
})();
