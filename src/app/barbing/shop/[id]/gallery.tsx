import { Image } from 'expo-image'
import { View } from 'react-native'
import { Header } from '../../../../components/ui/controls'
import { Glass } from '../../../../components/ui/Glass'
import { Screen } from '../../../../components/ui/Screen'
import { ShopPage } from '../../../../components/barbing/ShopPage'
import { T } from '../../../../components/ui/T'
import { stylesAt, TOOLS_PHOTO } from '../../../../data/barbing'
import { color } from '../../../../theme'

export default function Page() {
  return (
    <ShopPage>
      {(s) => (
        <Screen>
          <Header title="Photos" />
          <View style={{ gap: 12 }}>
            {[{ name: s.name, photo: s.photo }, ...(s.for === 'men' ? [{ name: 'Tools', photo: TOOLS_PHOTO }] : []), ...stylesAt(s.id)].map((p) => (
              <Glass key={p.name} radius={24}><Image source={p.photo} contentFit="cover" style={{ width: '100%', height: 210 }} accessibilityLabel={p.name} /><T weight="medium" style={{ padding: 14 }}>{p.name}</T></Glass>
            ))}
            <T size="small" tint={color.soft} center>Stock photos</T>
          </View>
        </Screen>
      )}
    </ShopPage>
  )
}
