import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { color } from '../../theme'
import { T } from './T'

const FRUIT = [
  'M645 270Q659 270 659 282L659 452A166 166 0 1 0 712 768L820 898Q826 907 816 912A345.5 345.5 0 0 1 300 616A345 346 0 0 1 645 270Z',
  'M691 378Q691 366 703 365Q790 363 860 353Q872 352 880 357C905 375 935 405 955 438Q958 444 949 449L706 551Q691 552 691 540Z',
  'M728 575L966 477Q975 474 979 482C1020 560 1022 660 983 739Q978 747 970 742L727 592Q718 583 728 575Z',
  'M691 668C691 645 722 634 746 648L935 762Q955 774 970 793L1094 936Q1104 950 1088 958L918 958Q908 958 902 950L700 695Q691 683 691 668Z',
]
const LEAF = 'M691 310L691 290C691 150 790 66 960 66L1010 68Q1039 70 1038 96C1030 215 905 345 716 341Q691 336 691 310Z'

/** The QIVENEX GO mark: an orange shaped like a Q, with a leaf. The app icons use the same drawing. */
export function LogoMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="249 64 900 900">
      {FRUIT.map((d) => <Path key={d} d={d} fill="#FF7300" />)}
      <Path d={LEAF} fill="#046A47" />
    </Svg>
  )
}

/** The mark with the name under it. */
export function Logo({ size }: { size: number }) {
  return (
    <View style={{ alignItems: 'center', gap: size * 0.14 }} accessible accessibilityRole="header" accessibilityLabel="QIVENEX GO">
      <LogoMark size={size} />
      <T size="hero" weight="bold" style={{ letterSpacing: 1.5 }}>QIVENEX <T size="hero" weight="bold" tint={color.orange} style={{ letterSpacing: 1.5 }}>GO</T></T>
    </View>
  )
}
