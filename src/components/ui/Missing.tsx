import { Empty, goBack, Header } from './controls'
import { Screen } from './Screen'

export function Missing({ what }: { what: string }) {
  return (
    <Screen>
      <Header title={what} />
      <Empty icon="help-circle-outline" title={`${what} not found`} body="It may have been removed, or the demo was reset." action="Go back" onAction={goBack} />
    </Screen>
  )
}
