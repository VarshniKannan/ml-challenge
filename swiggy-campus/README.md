# Swiggy Campus

A clickable prototype for colleges in remote villages where Swiggy does not deliver yet. Students order from Saturday to Thursday, and day scholars deliver on Friday evening.

Open `dist/swiggy-campus.html` in a browser. It is one file and works offline, on a laptop or a phone. On a laptop you also get a demo guide on the left and the MCP calls on the right. On a phone, tap the time at the top left for the same controls.

After editing anything in `src/`, run `node build.js` to rebuild that file.

`walkthrough.mp4` is a two-minute recording of the same demo with captions at the top and a computer-generated male voice, with no music. `walkthrough-no-voice.mp4` has soft music and clicks but no voice. `voice-script.txt` holds the spoken lines, for recording them in another voice.

## Video script (about 3 minutes)

Press **Restart demo** first. The steps match the numbers in the left panel.

| Time | Do this | Say this |
|---|---|---|
| 0:00 | Stay on the first screen | "Our college is 27 km from the nearest Swiggy zone. Students only have a few village cafés. Swiggy can't run daily delivery here without knowing if there is demand." |
| 0:15 | Tap **Order for Friday**, scroll the cafés | "So we start with one day. Order Saturday to Thursday, get it on Friday. These are small kitchens, so slots are limited and the timer keeps running." |
| 0:35 | Click step 3, tap **₹120, spicy, veg** (don't add the meal) | "I type my budget and what I feel like, and it suggests full meals with delivery included." |
| 0:50 | Click step 4, then **Swap and save**, then use the coupon | "Three cafés, one cart, one ₹15 delivery fee, because one student collects everything. The app also warns me when I'm about to overspend and offers a cheaper swap." |
| 1:15 | Pay with GPay, show the hand-over code | "Paid and booked for Friday." |
| 1:25 | Click step 5, pick the birthday cake, add two friends, send links, pay your share, tap **Remind** | "For a birthday cake, all five pay Swiggy directly. The café gets nothing until the fifth person pays, so nobody is left chasing friends for money." |
| 1:55 | Click step 6, claim a deal | "Near closing time, cafés sell leftovers at a discount or buy one get one, so less food is wasted." |
| 2:05 | Click step 7, scan, then share a coupon | "Buying at a café or its fest stall gives a coupon. I share it, my friend orders, and I earn another." |
| 2:20 | Click step 8, pick a slot, confirm, skip to Friday, tap through the run | "Day scholars already bring things for hostel friends. Now they choose their free slot and get paid for it." |
| 2:45 | Click step 9 | "We just reached 300 orders. Swiggy now has proof, so this college moves to alternate days, and later to instant delivery." |

The count starts at 296. The three-café cart adds 3 and the cake adds 1, so the zone unlocks only if you do both.

## Swiggy MCP

Responses are simulated in this prototype. No real order or payment is made.

| Step in the app | Swiggy MCP tool |
|---|---|
| Check the college address and what delivers there | `get_addresses`, `search_restaurants` |
| Café menu, meal suggestions | `get_restaurant_menu`, `search_menu` |
| Cart, coupons | `update_food_cart`, `fetch_food_coupons`, `apply_food_coupon` |
| UPI payment | `get_payment_options`, `check_payment_status` |
| Place and track | `place_food_order`, `track_food_order` |
| Hostel essentials (Instamart) | `update_cart`, `checkout` |

Swiggy MCP cannot do these today, so the prototype labels them "New campus layer": Friday slots, choosing student partners, one trip across cafés, split payment, closing-time deals, referral coupons and zone signals.

Questions a judge may ask:

- **Can one Swiggy cart hold many cafés?** No. Swiggy's docs tie a cart to one restaurant and clear it when you switch. The app fills and places one order per café, and the campus layer gives them all to one partner with one fee.
- **How does split payment work?** MCP takes one payment per order. The campus layer collects each share, and calls `place_food_order` once after the last one. If someone does not pay by Thursday midnight, everyone is refunded.
- **Is there an order limit?** Swiggy's order-food recipe mentions a ₹1,000 cart limit for Builders Club orders. Every sample order here is below that. Check the current docs before quoting it.
- **Are the village cafés on Swiggy?** They would have to be onboarded first. That is part of the proposal.

## What is real and what is sample

- Working: cart, slots, timers, split maths, payment lock, budget warning, meal ranking, partner slots, delivery steps, zone counter.
- Simulated: MCP responses, UPI, friends paying, other students taking slots.
- The meal finder is a ranking formula that runs in the browser. It is not an AI model yet. The real version would let an AI model call `search_menu`.
- The college, cafés, people, prices and usage figures are made up.

## Credits

Food and object images: Microsoft Fluent Emoji (MIT). Fonts: Baloo 2 and Mukta by Ek Type (SIL Open Font License). Video music and click sounds: original, generated by `tools/make_audio.py`, with no samples or third-party recordings. Voice: Kokoro-82M text-to-speech, voice `bm_fable` (Apache 2.0).
