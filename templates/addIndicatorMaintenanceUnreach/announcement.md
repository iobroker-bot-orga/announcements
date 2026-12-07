Please check requirement to add state using role 'indicator.maintenance.unreach'
### Notification from ioBroker Check and Service Bot

*This issue contains an English and a German section.*

*Deutsche Version siehe weiter unten.*

Dear adapter developer,

This adapter seems to use one or more states with the role `indicator.reachable`. This role has been deprecated. Current releases of typedetector, which is used by many vis implementations and iot, require a state with the role `indicator.maintenance.unreach` to correctly detect the online/offline status of a device.

So if this adapter currently uses a state with the role `indicator.reachable`, please add an additional new state with the role `indicator.maintenance.unreach`, typically named `xxx.unreachable`. The value of this state should always be the logically inverted value of the existing state with the role `indicator.reachable`.

A state with the role `indicator.reachable` is not used by typedetector, but best practice for existing states using the deprecated role is to keep them in order to provide the best compatibility. Removing such a state must always be considered a breaking change and could break existing vis implementations and scripts. So removing it is not recommended.

Please close this issue once you have reviewed the matter and decided how to proceed.

If you need any additional information, please ask in our development channels such as Telegram or Discord.

Feel free to contact me (@iobroker-bot) if you have any questions.

And **THANKS A LOT** for maintaining this adapter from me and all users.  
_Let's work together for the best user experience._

your  
_ioBroker Check and Service Bot_

@mcm1957 for evidence

- - -

**Deutschsprachige Version**

> **Hinweis:** Dieses Issue wurde automatisch erstellt. Bitte lies den deutschen Abschnitt weiter unten.

*Dieses Issue enthält einen englischen und einen deutschen Abschnitt.*

Liebe Adapterentwickler,

dieser Adapter verwendet anscheinend einen oder mehrere Zustände mit der Rolle `indicator.reachable`. Diese Rolle ist veraltet (deprecated). Aktuelle Versionen von typedetector, das von vielen vis-Implementierungen und iot verwendet wird, benötigen einen Zustand mit der Rolle `indicator.maintenance.unreach`, um den Online-/Offline-Status eines Geräts korrekt zu erkennen.

Falls dieser Adapter derzeit einen Zustand mit der Rolle `indicator.reachable` verwendet, füge bitte einen zusätzlichen neuen Zustand mit der Rolle `indicator.maintenance.unreach` hinzu, der typischerweise `xxx.unreachable` heißt. Der Wert dieses Zustands sollte immer der logisch invertierte Wert des vorhandenen Zustands mit der Rolle `indicator.reachable` sein.

Ein Zustand mit der Rolle `indicator.reachable` wird von typedetector nicht verwendet, aber die bewährte Vorgehensweise für bestehende Zustände mit der veralteten Rolle ist es, diese beizubehalten, um die bestmögliche Kompatibilität zu gewährleisten. Das Entfernen eines solchen Zustands muss immer als Breaking Change betrachtet werden und könnte bestehende vis-Implementierungen und Skripte beeinträchtigen. Daher wird das Entfernen nicht empfohlen.

Bitte das Issue schließen, sobald die Angelegenheit geprüft und eine Entscheidung getroffen wurde.

Falls du weitere Informationen benötigst, wende dich bitte an unsere Entwicklungskanäle wie Telegram oder Discord.

Bei Fragen kannst du dich gerne an mich wenden (@iobroker-bot).

Und **VIELEN DANK** von mir und allen Benutzern für die Pflege dieses Adapters.  
_Lasst uns gemeinsam für ein optimales Benutzererlebnis sorgen._

Euer  
_ioBroker Check- und Service-Bot_
