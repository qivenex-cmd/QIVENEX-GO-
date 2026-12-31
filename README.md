# QIVENEX GO (Expo app)

A clickable phone prototype by QIVENEX. All businesses, people, prices and figures are samples. It is not a Foody Takeout product, and Foody has not approved it.
No order is sent, no real money is taken, and everything is kept on the phone, so the app works without internet. Paystack test payments are optional, and are the only part that needs a connection.

## View it on a phone

1. Install **Expo Go** from the App Store or Google Play. It must support SDK 58.
2. In this folder, run `npm install` once, then `npm run phone`.
3. Scan the QR code with the iPhone camera, or with the scanner inside Expo Go on Android.

The phone and computer must share a Wi-Fi network. If the phone cannot connect, allow Node.js through Windows Firewall.
The address changes when the Wi-Fi changes, so use the newest QR code.

`npm run phone` starts the server and builds every version first. Wait for "Scan the QR code now". `npx expo start` also works, but the first scan is slow.

`npm test` checks the rules, and `npm run typecheck` checks the code.

## Install it on an Android phone

Expo Go only opens the app while the computer is serving it. To install a real copy with its own icon, build an APK:

1. Create a free account at https://expo.dev.
2. In this folder, run `npx eas-cli@latest login`.
3. Run `npm run build:android` and accept the suggested answers. This uploads the project to Expo, which builds it online.
4. Scan the QR code it prints with the phone's normal camera, download the file and tap **Install**.

Run step 3 again after changing the app. An iPhone copy needs a paid Apple Developer account.

## Paystack test payments

Checkout uses sample payments until you follow [docs/PAYSTACK_SETUP.md](docs/PAYSTACK_SETUP.md).

## Who can sign in

Everyone uses the same sign-in page, and the account decides which portal opens. The demo password is `demo1234`.

| Portal | Email |
| --- | --- |
| Customer who sees Hairdresser | `customer@demo.test` |
| Customer who sees Haircut | `customer2@demo.test` |
| Restaurant | `restaurant@demo.test` |
| Supermarket | `market@demo.test` |
| Barbershop | `barber@demo.test` |
| Hair salon | `hairdresser@demo.test` |
| Rider | `rider@demo.test` |

Admin access is not listed in the app. Its details are in a private file on the owner's computer that is kept out of git.
Sign-in runs on the phone only. It shows the flow but does not protect real data; a live system needs a server.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app` | One file per screen. `kitchen`, `shop`, `barber`, `rider` and `admin` are the business portals |
| `src/components/ui` | The glass look and shared pieces: buttons, dialogs, tab bar, photo picker |
| `src/components/account` | Sign-in, joining and addresses |
| `src/components/shopping` | Meals, products, restaurants and the food, market and hair switch |
| `src/components/orders` | Cart, bill, tracking and the 3D map |
| `src/components/barbing` | Booking a barber or hairdresser. `src/lib/hair.ts` decides who sees which |
| `src/components/portals` | Shared parts of the business portals |
| `src/components/vehicles` | The bike, keke and car stage |
| `src/data` | Sample menus, shops and accounts. `specs` holds forms, and `records` holds each business's own books |
| `src/lib` | Rules with tests: prices, orders, bookings, sign-in, records |
| `src/lib/scene` | The 3D road, city map, vehicles, people, sky and city music |
| `src/state/app.tsx` | Everything the portals share. It is saved on the phone after each change |
| `src/theme.ts` | Colours and type |
| `assets` | Photos, icons, 3D models and road surfaces. `map` holds still pictures of the 3D city, and `wall` holds small photos for the moving gallery |
| `supabase` | The payment server: functions, the payments table and its tests |
| `scripts` | Copies the app's prices to the payment server |
| `docs/brand` | The QIVENEX GO logo |
| `docs` | Payment set-up and screenshots. Internal planning files stay on the owner's computer |

## Pictures

Photos are from Unsplash, except the hairstyles in `assets/hair`, which are from Wikimedia Commons under CC BY-SA 4.0 and CC BY 2.0. Those need credit too. The 3D vehicles are free models under CC BY 4.0, which requires credit. Keep the Picture credits
page (`src/data/info.ts`) in the app for as long as the models are used. The files were made smaller. Road surfaces are from Poly Haven (CC0).
The people are from the Microsoft Rocketbox library (MIT). Keep `assets/people/LICENSE.md` with them.
