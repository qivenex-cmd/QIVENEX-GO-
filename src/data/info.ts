import { APP_NAME } from '../config'

export const INFO: Record<string, { title: string; items: [string, string][] }> = {
  about: {
    title: `About ${APP_NAME}`,
    items: [
      ['What this is', 'A concept app made by QIVENEX to show how ordering could look and feel on a phone. The shops and people in it are invented.'],
      ['What is real', 'Nothing here is live. Meals, prices, ratings and wallet money are samples. No order reaches a restaurant and no real money is taken.'],
      ['Where your changes go', 'Your cart, favourites and orders stay on this phone and clear when the app closes.'],
    ],
  },
  faq: {
    title: 'FAQ',
    items: [
      ['Will food be delivered?', 'No. This is a demo, so orders stop at the confirmation screen.'],
      ['Is there a promo code to try?', 'Yes. Enter DEMO20 in the cart for 20% off food.'],
      ['Why does the glass look flat on my phone?', 'Phones older than Android 12 show a simpler glass. You can also turn off live blur in Profile to save battery.'],
    ],
  },
  terms: {
    title: 'Terms of use',
    items: [['Not written yet', 'The final terms must come from the business that runs the app, checked by its lawyer.']],
  },
  privacy: {
    title: 'Privacy policy',
    items: [
      ['In this demo', 'The app sends nothing you type to anyone. Even so, please do not enter real passwords or addresses.'],
      ['Before launch', 'A real policy is needed, covering what is collected, why, and how long it is kept under Nigerian data protection law.'],
    ],
  },
  credits: {
    title: 'Picture credits',
    items: [
      ['3D people', 'People and their recorded movements from the Microsoft Rocketbox Avatar Library, copyright 2020 Microsoft, MIT licence. Converted to web files by CodePawl. Made smaller for this app. Not made or endorsed by Microsoft.'],
      ['Road surfaces', 'Asphalt and red earth by Poly Haven, polyhaven.com. Licence: CC0, free to use.'],
      ['3D bike', '“Akt Tt Ds 200 repainted” by e-restrepo1114, from sketchfab.com/3d-models/akt-tt-ds-200-repainted-c32f7b87090d4ce4b10c76e844dc86cd. Licence: CC BY 4.0.'],
      ['3D keke', '“Autorickshaw1” by IanWhittaker, from sketchfab.com/3d-models/autorickshaw1-51e82b5a013e4eb182a5ba69cef13b5a. Licence: CC BY 4.0.'],
      ['3D car', '“Ace ’11 - Low Poly model” by Daniel Zhabotinsky, from sketchfab.com/3d-models/ace-11-low-poly-model-055ff8a21b8d4d279debca089e2fafcd. Licence: CC BY 4.0.'],
      ['Changes made', 'The model files were made smaller and still pictures were taken from them. The licence is at creativecommons.org/licenses/by/4.0.'],
    ],
  },
}
