
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";


export class noResultsFound extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.cssPathMain = "assets/vars.css";
        this.cssPathComponent = "/components/noResultsFound/noResultsFound.css";

        this.unsubs = [];
    }

    //TODO fixa bilder

    connectedCallback() {

        const view = this.getAttribute("view");
        const activeFilter = this.getAttribute("activeFilter").split("::")[2].toUpperCase();
        console.log("view: " + view);
        console.log("filter:" + activeFilter);

        let AVAILABLE_MESSAGES = {
            HOME: {
                UPCOMING: {
                    image: "",
                    title: "Your social life is looking pretty empty...",
                    description: "Go crash some public events below",
                    button: {
                        text: "Browse public events",
                        event: EVENTS.VIEW.SEARCH,
                    },
                },
                INVITED: {
                    image: "",
                    title: "Seems like you already responded to everything",
                    description: "Or you simply didn't get any invitations...",
                    button: {
                        text: "Lets find out which one is correct",
                        event: EVENTS.FILTER.HOME.UPCOMING,
                    },
                },
                HOSTING: {
                    image: "",
                    title: "Too lazy to host anything?",
                    description: "Stop waiting around and make your own plans",
                    button: {
                        text: "Create event",
                        event: EVENTS.POPUP.OPEN.NEW_EVENT,
                    },
                },
            },
            CALS: {
                ALL: {
                    image: "",
                    title: "Your schedule is a complete void",
                    description: "Try organizing your chaotic life for once :)",
                    button: {
                        text: "Create calendar",
                        event: EVENTS.POPUP.OPEN.CAL,
                    },
                },
                PRIVATE: {
                    image: "",
                    title: "No secret plans yet?",
                    description: "Hide your shady business in a private calendar :)",
                    button: {
                        text: "Create private calendar",
                        event: EVENTS.POPUP.OPEN.CAL,
                    },
                },
                PUBLIC: {
                    image: "",
                    title: "You're not part of any public calendars",
                    description: "Go lurk on what everyone else is doing",
                    button: {
                        text: "Browse calendars",
                        event: EVENTS.VIEW.SEARCH,
                    },
                },
            },
            SEARCH: {
                EVENT: {
                    image: "",
                    title: "Nada. Nothing. Zero events found.",
                    description: "Maybe you made that up?",
                    button: null,
                },
                CAL: {
                    image: "",
                    title: "No calendars match whatever you just typed",
                    description: "Try spelling it right next time",
                    button: null,
                },
                USER: {
                    image: "",
                    title: "That person doesn't exist... at least not here",
                    description: "Are you sure you didn't imagine them?",
                    button: null,
                },
            },
            CHAT: {
                ALL: {
                    image: "",
                    title: "Crickets... nobody is talking to you",
                    description: "Go slide into some DMs",
                    button: null,
                },
                DM: {
                    image: "",
                    title: "No chats found",
                    description: "Looks like you're talking to ghosts",
                    button: null,
                },
                CAL: {
                    image: "",
                    title: "No group chats found",
                    description: "Guess you got left out of the group chat...",
                    button: null,
                },
            },
            PEOPLE: {
                FRIENDS: {
                    image: "",
                    title: "You have no friends...",
                    description: "Uhuh how sad",
                    button: {
                        text: "Go find some friends",
                        event: EVENTS.VIEW.SEARCH,
                    },
                },
                BLOCKED: {
                    image: "",
                    title: "Seems like you dont hate anyone :)",
                    description: "Want to block some users?",
                    button: {
                        text: "Search users to block",
                        event: EVENTS.VIEW.SEARCH,
                    },
                },
                REQUEST: {
                    image: "",
                    title: "Sorry, nobody wants to be your friend...",
                    description: "View your current boring friends",
                    button: {
                        text: "View friends",
                        event: EVENTS.FILTER.PEOPLE.FRIENDS,
                    },
                },
            },

        }


        const matchedMessage = AVAILABLE_MESSAGES[view]?.[activeFilter];

        if (!matchedMessage) {
            this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="${this.cssPathMain}">
            <link rel="stylesheet" href="${this.cssPathComponent}">
            <h2>No results found</h2>
        `;
            return;
        }

        this.shadowRoot.innerHTML = `
        <link rel="stylesheet" href="${this.cssPathMain}">
        <link rel="stylesheet" href="${this.cssPathComponent}">
        <h2>${matchedMessage.title}</h2>
        <p>${matchedMessage.description}</p>
    `;

        if (matchedMessage.button?.text) {
            const btn = document.createElement("text-button");
            btn.textContent = matchedMessage.button.text;

            if (matchedMessage.button.event) {
                btn.addEventListener("click", () => {
                    const unsub = PubSub.publish(matchedMessage.button.event);
                    this.unsubs.push(unsub);
                });
            }

            this.shadowRoot.appendChild(btn);
        }
    }

    disconnectedCallback() {
        this.unsubs.forEach(unsub => unsub());
        this.unsubs = [];
    }
}
window.customElements.define("no-results-found", noResultsFound);
