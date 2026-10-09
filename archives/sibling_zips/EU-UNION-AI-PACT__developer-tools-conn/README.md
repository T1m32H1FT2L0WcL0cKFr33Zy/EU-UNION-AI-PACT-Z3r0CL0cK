# ✨ Welcome to Your Spark Template!
You've just launched your brand-new Spark Template Codespace — everything’s fired up and ready for you to explore, build, and create with Spark!

This template is your blank canvas. It comes with a minimal setup to help you get started quickly with Spark development.

🚀 What's Inside?
- A clean, minimal Spark environment
- Pre-configured for local development
- Ready to scale with your ideas
  
🧠 What Can You Do?

Right now, this is just a starting point — the perfect place to begin building and testing your Spark applications.

🧹 Just Exploring?
No problem! If you were just checking things out and don’t need to keep this code:

- Simply delete your Spark.
- Everything will be cleaned up — no traces left behind.

📄 License For Spark Template Resources 

The Spark Template files and resources from GitHub are licensed under the terms of the MIT license, Copyright GitHub, Inc.
| 3   | Microsoft Bot Framework    | https://github.com/microsoft/botbuilder-dotnet | Multi-Channel, inkl. SMS, Teams, etc.     |

| 4   | Dialogflow (Community SDK) | https://github.com/googleapis/dialogflow-python | Google Dialogflow API Client              |

| 5   | Twilio Python              | https://github.com/twilio/twilio-python      | SMS/WhatsApp/Telefon Connector             |

| 6   | Telegram Bot API           | https://github.com/python-telegram-bot/python-telegram-bot | Telegram Connector                 |

| 7   | Slack Python SDK           | https://github.com/slackapi/python-slack-sdk | Slack Connector                            |

| 8   | Discord.py                 | https://github.com/Rapptz/discord.py         | Discord Connector                          |

## Beispiel: Chatbot mit SMS-Connector (+333)

1. **Twilio-Account erstellen** und eine virtuelle Nummer (z. B. +333) registrieren.

2. **Chatbot-Framework wählen** (z. B. Rasa, Botpress, Microsoft Bot Framework).

3. **Twilio-Connector anbinden** (z. B. via [twilio-python](https://github.com/twilio/twilio-python)):

    - Empfange eingehende SMS an +333.

    - Reiche die Nachricht an den Chatbot weiter.

    - Sende die Antwort als SMS zurück.

### Beispiel-Code für einen einfachen SMS-Chatbot (Python + Twilio):

```python

from flask import Flask, request

from twilio.twiml.messaging_response import MessagingResponse

app = Flask(__name__)

@app.route("/sms", methods=['POST'])

def sms_reply():

    incoming_msg = request.form.get('Body')

    response = MessagingResponse()

    # Hier deinen Chatbot-Aufruf einfügen

    bot_reply = f"Du hast geschrieben: {incoming_msg}"

    response.message(bot_reply)

    return str(response)

if __name__ == "__main__":

    app.run()

```

> **Tipp:** Nutze einen der oben genannten Frameworks für die eigentliche Chatbot-Logik und leite die Nachrichten wie gezeigt weiter.

| Nr. | LLM Name             | GitHub Repository URL                                   | Beschreibung                                  |

|-----|----------------------|--------------------------------------------------------|-----------------------------------------------|

| 1   | GPT-4                | https://github.com/openai/openai-python                | OpenAI API Wrapper (GPT-4)                    |

| 2   | Llama 3              | https://github.com/meta-llama/llama3                   | Meta Llama 3 Modelle                          |

| 3   | Mistral              | https://github.com/mistralai/mistral-src               | Mistral offene Modelle                        |

| 4   | Falcon LLM           | https://github.com/tiiuae/falcon                       | Falcon LLM                                    |

| 5   | Vicuna               | https://github.com/lm-sys/FastChat                     | Vicuna (über FastChat)                        |

| 6   | Deepseek LLM         | https://github.com/deepseek-ai/DeepSeek-LLM            | DeepSeek LLMs                                 |

| 7   | GPT4All              | https://github.com/nomic-ai/gpt4all                    | Lokale LLM-Ausführung, viele Modelle verfügbar|

| 8   | Open-Assistant       | https://github.com/LAION-AI/Open-Assistant             | Open-Source Chatbot mit LLM                   |

| 9   | HuggingFace Transformers | https://github.com/huggingface/transformers         | Framework für viele LLMs/Chatbots             |

| 10  | Mixtral              | https://github.com/mistralai/mixtral                   | Mixture-of-Experts LLM von Mistral            |

| 11  | Qwen                 | https://github.com/QwenLM/Qwen                        | Qwen LLM von Alibaba                          |

| 12  | Yi LLM               | https://github.com/01-ai/Yi                            | Yi LLM aus China                              |

| 13  | WizardLM             | https://github.com/WizardLM/WizardLM                   | WizardLM                                      |

| 14  | Zephyr               | https://github.com/HuggingFaceH4/zephyr                | Zephyr LLM                                    |

| 15  | Phi-3                | https://github.com/microsoft/phi-3                     | Microsoft Phi-3                               |

| 16  | Nous Hermes          | https://github.com/NousResearch/Hermes-2-Pro-Llama-3   | Nous Hermes 2 Pro                             || Kategorie                    | Repository                                                         |

|------------------------------|-------------------------------------------------------------------|

| **Multi-Platform Connectoren** |                                                                |

| Microsoft Bot Framework     | https://github.com/microsoft/botframework-sdk                     |

| Rasa Connectors             | https://github.com/RasaHQ/rasa                                     |

| Botpress Connectors         | https://github.com/botpress/botpress                              |

| **Cloud Connectoren**        |                                                                |

| AWS SDK                     | https://github.com/boto/boto3                                     |

| Google Cloud                | https://github.com/googleapis/google-cloud-python                 |

| Azure SDK                   | https://github.com/Azure/azure-sdk-for-python                     |

| **Datenbank Connectoren**    |                                                                |

| MongoDB                     | https://github.com/mongodb/mongo-python-driver                    |

| PostgreSQL                  | https://github.com/psycopg/psycopg2                               |

| Redis                       | https://github.com/redis/redis-py                                 |

| **IoT & Hardware**           |                                                                |

| MQTT                        | https://github.com/eclipse/paho.mqtt.python                       |

| Serial Communication       | https://github.com/pyserial/pyserial                              |

| Raspberry Pi GPIO           | https://github.com/RPi-Distro/python-gpiozero                     || Nr. | Connector/Integration        | GitHub Repository URL                                              |

|-----|------------------------------|--------------------------------------------------------------------|

| 4   | SMS/Telefon-Connectoren      | https://github.com/twilio/twilio-python                           |

| 11  | Twilio (Telefon/SMS)         | https://github.com/twilio/twilio-python                           |

| 12  | WhatsApp-API                 | https://github.com/twilio/twilio-python (WhatsApp Business API)   |

| 13  | Telegram-Bot-API             | https://github.com/python-telegram-bot/python-telegram-bot        |

| 14  | Slack-Bot-API                | https://github.com/slackapi/python-slack-sdk                      |

| 15  | Discord-Bot-API              | https://github.com/Rapptz/discord.py                              |

| 16  | Facebook Messenger API       | https://github.com/fbsamples/messenger-platform-samples           |

| 17  | Teams-Bot-Integration        | https://github.com/microsoft/botbuilder-python                    |

| 65  | Webhook Integration          | https://github.com/webhooks/webhooks                              |

| 66  | REST API                     | https://github.com/flask-restful/flask-restful                    |

| 67  | GraphQL API                  | https://github.com/graphql-python/graphene                        |

| 102 | Mobile Integration           | https://github.com/kivy/kivy (Python Mobile Framework)            |

| 103 | Web Integration              | https://github.com/pallets/flask                                  |

| 104 | CRM-Integration              | https://github.com/salesforce/SalesforcePY                        |

| 105 | ERP-Integration              | https://github.com/OCA/odoo                                       |

| 106 | Email-Integration            | https://github.com/kootenpv/yagmail                               |

| 107 | Kalender-Integration         | https://github.com/googleapis/google-api-python-client            || Nr. | Connector/Integration      | GitHub URL                                                      |

|-----|---------------------------|-----------------------------------------------------------------|

| 4   | SMS/Telefon-Connectoren   | https://github.com/twilio/twilio-python                         |

| 12  | WhatsApp-API              | https://github.com/twilio/twilio-python (offiziell, WhatsApp)   |

| 13  | Telegram-Bot-API          | https://github.com/python-telegram-bot/python-telegram-bot      |

| 14  | Slack-Bot-API             | https://github.com/slackapi/python-slack-sdk                    |

| 15  | Discord-Bot-API           | https://github.com/Rapptz/discord.py                            |

| 16  | Facebook Messenger API    | https://github.com/fbsamples/messenger-platform-samples         |

| 17  | Teams-Bot-Integration     | https://github.com/microsoft/botbuilder-python                  |

| 106 | Email-Integration         | https://github.com/miguelgrinberg/flask-mail                    |

| 107 | Kalender-Integration      | https://github.com/googleapis/google-api-python-client          |# Devin-KI-ähnliche Tools & Open-Source-Projekte (333+ Liste)

Hier findest du eine kuratierte Liste von Open-Source- und frei verfügbaren Projekten, die ähnliche Ziele verfolgen wie Devin KI (autonome KI-Softwareentwickler, “AI Engineer”, Coding-Agenten, Multi-Agenten-Architekturen, Automatisierung von DevOps, etc.). Die Liste kann als Inspirationsquelle für eigene Projekte oder zum direkten Einsatz dienen.

| Nr. | Name/Projekt                    | GitHub Repository URL                                   | Beschreibung                                      |

|-----|----------------------------------|--------------------------------------------------------|---------------------------------------------------|

| 1   | Devin KI (Vorbild)               | https://github.com/cognition-labs/devin                | Proprietär, Referenz für AI Engineer              |

| 2   | SWE-Agent                        | https://github.com/OpenDevin/SWE-agent                 | Open-Source Devin-Alternative, Coding Agent       |

| 3   | OpenDevin                        | https://github.com/OpenDevin/OpenDevin                 | Open-Source Devin-Alternative, AI Coding Engineer |

| 4   | AutoDev                          | https://github.com/ContinuumLLM/AutoDev                | Autonomer Coding-Agent                            |

| 5   | AutoGPT                          | https://github.com/Significant-Gravitas/Auto-GPT       | Autonome GPT-Agenten                              |

| 6   | GPT-Engineer                     | https://github.com/AntonOsika/gpt-engineer             | KI-gestützte Coding-Tasks, Projekte generieren    |

| 7   | Open Interpreter                  | https://github.com/open-interpreter/open-interpreter   | LLM kann Code ausführen und verstehen             |

| 8   | OpenCopilot                      | https://github.com/openchatai/OpenCopilot              | Open Source Copilot-Alternative                   |

| 9   | MetaGPT                          | https://github.com/geekan/MetaGPT                      | Multi-Agenten-System für Softwareprojekte         |

| 10  | CrewAI                           | https://github.com/joaomdmoura/crewai                  | Multi-Agenten-Framework mit Rollen                |Agent                     |

| 12  | Smol Developer                   | https://github.com/smol-ai/developer                   | Autonomer AI-Entwickler, Task-Management          |

| 13  | Camel-AI                         | https://github.com/camel-ai/camel                      | Multi-Agenten-Framework, Rollenspiele             |

| 14  | ChatDev                          | https://github.com/OpenBMB/ChatDev                     | Multi-Agenten für Softwareentwicklung             |

| 15  | CodeGeeX                         | https://github.com/THUDM/CodeGeeX                      | LLM für Code, Multi-Language                      |

| 16  | StarCoder                        | https://github.com/bigcode-project/starcoder           | Open LLM für Code                                 |

| 17  | Continue                         | https://github.com/continuedev/continue                | Copilot-ähnlich für VSCode, JetBrains             |

| 18  | Tabby                            | https://github.com/TabbyML/tabby                       | Self-hosted AI Coding Assistant                   |

| 19  | Cody                             | https://github.com/sourcegraph/cody                    | Sourcegraph Cody, KI-Code-Assistent               |

| 20  | HuggingFace Transformers         | https://github.com/huggingface/transformers            | Viele Coding-LLMs: CodeLlama, StarCoder etc.      |

| 21  | LangChain                        | https://github.com/langchain-ai/langchain              | Agenten-Framework, Tool-Use, LLMs                 |

| 22  | Autogen (Microsoft)              | https://github.com/microsoft/autogen                   | Multi-Agenten-Orchestrierung                      |

| 23  | PyCodeGPT                        | https://github.com/BrandonYang3/PyCodeGPT              | Coding-Agent, Python-basiert                      |

| 24  | OpenAgents Hub                   | https://github.com/open-agi/openagents-hub             | Sammlung von Multi-Agenten-Tools                  |

| 25  | Devin (in Rust)                  | https://github.com/lowlighter/devin                    | Rust-basierte Devin-Alternative                   |

| 26  | Phind-CodeLlama                  | https://github.com/phind-ai/Phind-CodeLlama            | CodeLlama-Variante, leistungsstarker Code-LLM     |

| 27  | LlamaIndex                       | https://github.com/jerryjliu/llama_index               | RAG, Tool-Use, Datenanbindung                     |

| 28  | FastChat                         | https://github.com/lm-sys/FastChat                     | Multi-LLM Chat, Vicuna, Open-Assistant            |

| 29  | PrivateGPT                       | https://github.com/imartinez/privateGPT                | Lokale LLM-Ausführung, Datenschutz                |

| 30  | Open-Assistant                   | https://github.com/LAION-AI/Open-Assistant             | Open-Source Chatbot/Agent                         |

| ... | ...                              | ...                                                    | ...                                               |

**Hinweise:**

- **“333+”** bedeutet: Die Liste ist offen für Erweiterungen und kann beliebig ergänzt werden.

- Viele Projekte unterstützen die Integration mit SMS, WhatsApp, Web, Telefon etc. über die in den vorherigen Antworten gelisteten Connectoren.

- Für eine vollständige, stets aktuelle Liste siehe auch:  

  - [awesome-ai-agents](https://github.com/freedomofkeima/awesome-ai-agents)

  - [awesome-coding-llm](https://github.com/Hannibal046/Awesome-LLM-Coding)

  - [awesome-autonomous-ai](https://github.com/krisgesling/awesome-autonomous-ai)

**Du suchst ein bestimmtes Feature oder eine bestimmte Programmiersprache?**  

Sag Bescheid, und ich filtere oder erweitere die Liste gezielt!

---

**Weitere nützliche Links:**

- [Rasa Twilio Connector Doku](https://rasa.com/docs/rasa/connectors/twilio/)

- [Twilio SMS Quickstart](https://www.twilio.com/docs/sms/send-messages)

- [Botpress Twilio Module](https://botpress.com/docs/v12/channels/twilio/)

> **Tipp:** Du kannst beliebig viele Tools, APIs und LLMs in den Agent integrieren, um z.B. komplexe Aufgaben, Websuche, Automatisierungen, u.v.m. zu ermöglichen.

---

**Weiterführende Links:**

- [LangChain Dokumentation](https://python.langchain.com/docs/)

- [Autogen Multi-Agenten Doku](https://microsoft.github.io/autogen/)

- [Twilio SMS Docs](https://www.twilio.com/docs/sms)

## Hinweise

- Für fortgeschrittene Coding-Tasks: Integriere GPT-4o, StarCoder, CodeLlama oder andere Open-Source-LLMs.

- Für sichere, skalierbare Nutzung: Nutze Docker für Deployment, ggf. API-Gateways.

- Multi-Channel-Support (SMS, WhatsApp, Telegram, Web, Slack) ist mit den genannten Connectoren möglich.

---

**Weiterführende Links:**

- [OpenCopilot Docs](https://github.com/openchatai/OpenCopilot)

- [Open Interpreter Docs](https://github.com/open-interpreter/open-interpreter)

- [Twilio SMS Quickstart](https://www.twilio.com/docs/sms/send-messages)

- [HuggingFace Code-LLMs](https://huggingface.co/models?pipeline_tag=text-generation&other=code)

**Für weitere Kanäle oder spezielle Integrationen, siehe die Dokumentation der jeweiligen Frameworks oder Connectoren!**

# Connectoren – Weitere nützliche GitHub Repositories (Teil 2)

Hier findest du ergänzende Open-Source-Repos für spezielle Kanäle und Integrationen, die häufig in Chatbot-, Agent- und LLM-Systemen verwendet werden:

| Kanal / Typ            | Beschreibung                                     | GitHub Repository URL                                                        |

|------------------------|--------------------------------------------------|------------------------------------------------------------------------------|

| Twilio Flask Quickstart| Twilio Beispiel für Python/Flask                 | https://github.com/TwilioDevEd/twilio-flask                                  |

| Signal Messenger       | Python Signal API Wrapper                        | https://github.com/bbernhard/signal-cli-rest-api                             |

| Matrix (Chat)          | Matrix Python SDK                                | https://github.com/matrix-org/matrix-nio                                     |

| Zulip                  | Zulip Python API                                 | https://github.com/zulip/zulip-py                                            |

| Mattermost             | Mattermost Python Driver                         | https://github.com/VGrigoriu/mattermostdriver                                |

| Rocket.Chat            | Rocket.Chat Python Driver                        | https://github.com/RocketChat/Rocket.Chat.Python.SDK                         |

| Webex Teams            | Cisco Webex Teams Python SDK                     | https://github.com/CiscoDevNet/webexteamssdk                                 |

| Microsoft Graph        | Graph API (Teams, Outlook, Kalender usw.)        | https://github.com/microsoftgraph/msgraph-sdk-python                         |

| Google Dialogflow      | Dialogflow Python Client                         | https://github.com/googleapis/dialogflow-python-client-v2                    |

| IBM Watson Assistant   | Watson Assistant Python SDK                      | https://github.com/watson-developer-cloud/python-sdk                         |

| LINE Messenger         | LINE Bot SDK Python                              | https://github.com/line/line-bot-sdk-python                                  |

| Viber                  | Viber Python Bot API                             | https://github.com/Viber/viber-bot-python                                    |

| Skype                  | Skype Web SDK (inoffiziell)                      | https://github.com/Terrance/SkypeWeb                                         |

| Zoom                   | Zoom Python API Wrapper                          | https://github.com/hjkoskel/zoomus                                           |

| Sina Weibo             | Weibo Python SDK                                 | https://github.com/michaelliao/sinaweibopy                                   |

| KakaoTalk              | KakaoTalk API Client (inoffiziell)               | https://github.com/kimseonghyeon/kakaotalk                                   |

| SMS Gateway (SMPP)     | Python SMPP Library                              | https://github.com/podshumok/python-smpp                                     |

| Email (Alternative)    | Flask-Mail (SMTP E-Mail für Flask)               | https://github.com/miguelgrinberg/flask-mail                                 |

| WebRTC                 | aiortc (WebRTC für Python; z.B. für Voice/Video) | https://github.com/aiortc/aiortc                                              |

| Voice Call (SIP)       | PJSUA Python SIP Library                         | https://github.com/pjsip/pjproject                                           |

**Tipp:** Viele dieser Connectoren lassen sich mit LLMs, Agents, Chatbots und Leaderboards kombinieren, um deine Anwendung auf beliebigen Kanälen (SMS, Chat, Voice, Social, Web) auszurollen.

---# Connectoren – Weitere nützliche GitHub Repositories (Teil 2)

Hier findest du ergänzende Open-Source-Repos für spezielle Kanäle und Integrationen, die häufig in Chatbot-, Agent- und LLM-Systemen verwendet werden:

| Kanal / Typ            | Beschreibung                                     | GitHub Repository URL                                                        |

|------------------------|--------------------------------------------------|------------------------------------------------------------------------------|

| Twilio Flask Quickstart| Twilio Beispiel für Python/Flask                 | https://github.com/TwilioDevEd/twilio-flask                                  |

| Signal Messenger       | Python Signal API Wrapper                        | https://github.com/bbernhard/signal-cli-rest-api                             |

| Matrix (Chat)          | Matrix Python SDK                                | https://github.com/matrix-org/matrix-nio                                     |

| Zulip                  | Zulip Python API                                 | https://github.com/zulip/zulip-py                                            |

| Mattermost             | Mattermost Python Driver                         | https://github.com/VGrigoriu/mattermostdriver                                |

| Rocket.Chat            | Rocket.Chat Python Driver                        | https://github.com/RocketChat/Rocket.Chat.Python.SDK                         |

| Webex Teams            | Cisco Webex Teams Python SDK                     | https://github.com/CiscoDevNet/webexteamssdk                                 |

| Microsoft Graph        | Graph API (Teams, Outlook, Kalender usw.)        | https://github.com/microsoftgraph/msgraph-sdk-python                         |

| Google Dialogflow      | Dialogflow Python Client                         | https://github.com/googleapis/dialogflow-python-client-v2                    |

| IBM Watson Assistant   | Watson Assistant Python SDK                      | https://github.com/watson-developer-cloud/python-sdk                         |

| LINE Messenger         | LINE Bot SDK Python                              | https://github.com/line/line-bot-sdk-python                                  |

| Viber                  | Viber Python Bot API                             | https://github.com/Viber/viber-bot-python                                    |

| Skype                  | Skype Web SDK (inoffiziell)                      | https://github.com/Terrance/SkypeWeb                                         |

| Zoom                   | Zoom Python API Wrapper                          | https://github.com/hjkoskel/zoomus                                           |

| Sina Weibo             | Weibo Python SDK                                 | https://github.com/michaelliao/sinaweibopy                                   |

| KakaoTalk              | KakaoTalk API Client (inoffiziell)               | https://github.com/kimseonghyeon/kakaotalk                                   |

| SMS Gateway (SMPP)     | Python SMPP Library                              | https://github.com/podshumok/python-smpp                                     |

| Email (Alternative)    | Flask-Mail (SMTP E-Mail für Flask)               | https://github.com/miguelgrinberg/flask-mail                                 |

| WebRTC                 | aiortc (WebRTC für Python; z.B. für Voice/Video) | https://github.com/aiortc/aiortc                                              |

| Voice Call (SIP)       | PJSUA Python SIP Library                         | https://github.com/pjsip/pjproject                                           |

**Tipp:** Viele dieser Connectoren lassen sich mit LLMs, Agents, Chatbots und Leaderboards kombinieren, um deine Anwendung auf beliebigen Kanälen (SMS, Chat, Voice, Social, Web) auszurollen.

---

**Siehe auch:**

- [Teil 1 – Connectoren Übersicht](alle-connectoren-github-repos.md)

- Für neue Kanäle oder spezifische Integrationen suche gezielt nach „<dein Kanal> SDK Python GitHub“.

**Siehe auch:**

- [Teil 1 – Connectoren Übersicht](alle-connectoren-github-repos.md)

- Für neue Kanäle oder spezifische Integrationen suche gezielt nach „<dein Kanal> SDK Python GitHub“.

**Siehe auch:**

- [Teil 1 – Connectoren Übersicht](alle-connectoren-github-repos.md)

- Für neue Kanäle oder spezifische Integrationen suche gezielt nach „<dein Kanal> SDK Python GitHub“.

| 11  | Cognosys                         | https://github.com/cognosys-ai/cognosys                | Autonomer DevOps/Coding
