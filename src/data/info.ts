import { APP_NAME } from '../config'

export const INFO: Record<string, { title: string; items: [string, string][] }> = {
  about: {
    title: `About ${APP_NAME}`,
    items: [
      ['What this is', 'A concept app made by QIVENEX to show how ordering could look and feel on a phone. The shops and people in it are invented.'],
      ['What is real', 'Nothing here is live. Meals, prices, ratings and wallet money are samples. No order reaches a restaurant and no real money is taken.'],
      ['Where your changes go', 'Your cart, orders, bookings and photos are kept on this phone, so the app works without internet. Nothing is sent anywhere. To erase it all, open Profile, Security, then Clear my demo data.'],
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
      ['Photo: blonde braids', '“A braid display 02” by Umshushima, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: inside a salon', '“Braider at a hair salon” by Adaku Nwakanma, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: passion twists', '“African kenkey hair treatment” by Emmanuel Mettle, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: natural hair care', '“Conrows braiding” by SimiChelsea, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: hot water set', '“Creating curls with hot water during Hair Braiding” by Confidence24, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: pattern cornrows', '“A person head with neasty braided hear” by Hauwasysy, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: long braids', '“Rasta hairstyle” by Happiness Stephen, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: jumbo braids', '“Hairstyle Name- IJEGO” by Djelectraofficial, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: zigzag cornrows', '“Cornrow Hairstyling” by Nwonwu Uchechukwu P, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: crown braids studio', '“Styling Serenity,A Moment in the Maestro’s Chair” by TracyWeru, Wikimedia Commons. Licence: CC BY-SA 4.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['Photo: bantu knots', '“Nubian Knots” by Bluenile Photography c/o A. Smith, Wikimedia Commons. Licence: CC BY 2.0. Cropped and made smaller. The people pictured do not endorse this app.'],
      ['3D people', 'People and their recorded movements from the Microsoft Rocketbox Avatar Library, copyright 2020 Microsoft, MIT licence. Converted to web files by CodePawl. Made smaller for this app. Not made or endorsed by Microsoft.'],
      ['Road surfaces', 'Asphalt and red earth by Poly Haven, polyhaven.com. Licence: CC0, free to use.'],
      ['3D bike', '“Akt Tt Ds 200 repainted” by e-restrepo1114, from sketchfab.com/3d-models/akt-tt-ds-200-repainted-c32f7b87090d4ce4b10c76e844dc86cd. Licence: CC BY 4.0.'],
      ['3D keke', '“Autorickshaw1” by IanWhittaker, from sketchfab.com/3d-models/autorickshaw1-51e82b5a013e4eb182a5ba69cef13b5a. Licence: CC BY 4.0.'],
      ['3D car', '“Ace ’11 - Low Poly model” by Daniel Zhabotinsky, from sketchfab.com/3d-models/ace-11-low-poly-model-055ff8a21b8d4d279debca089e2fafcd. Licence: CC BY 4.0.'],
      ['Photo licences', 'creativecommons.org/licenses/by-sa/4.0 and creativecommons.org/licenses/by/2.0. The cropped CC BY-SA photos stay under that same licence.'],
      ['Changes made', 'The model files were made smaller and still pictures were taken from them. The licence is at creativecommons.org/licenses/by/4.0.'],
    ],
  },
}
