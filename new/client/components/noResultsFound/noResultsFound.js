
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";


export class noResultsFound extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.cssPathMain = "assets/vars.css";
        this.cssPathComponent = "/components/noResultsFound/noResultsFound.css";

    }

    connectedCallback() {
        //TODO lägga alla if-satser i ett objekt
        //TODO felsöka homeView, eventList och noResultsFound

        const view = this.getAttribute("view");
        const activeFilter = this.getAttribute("activeFilter").split("::")[2].toUpperCase();
        console.log("view: " + view);
        console.log("filter:" + activeFilter);


        /*
        let message = {
            image: "",
            title: "No results found",
            description: "",
            button: "",
        };

        if (view === "HOME") {
            if (activeFilter === "UPCOMING") {
                message.image = "";
                message.title = "No upcoming events yet";
                message.description = "You can browse public events below";
                message.button = "";
            }

            else if (activeFilter === "INVITED") {
                message.image = "";
                message.title = "No invites to respond to";
                message.description = "You can view accepted events below";
                message.button = "";
            }

            else if (activeFilter === "HOSTING") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }
        }

        else if (view === "CALS") {
            if (activeFilter === "ALL") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }

            else if (activeFilter === "PRIVATE") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }

            else if (activeFilter === "PUBLIC") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }
        }

        else if (view === "SEARCH") {
            if (activeFilter === "EVENT") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }

            else if (activeFilter === "CAL") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }

            else if (activeFilter === "USER") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }
        }

        else if (view === "CHAT") {
            if (activeFilter === "ALL") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }

            else if (activeFilter === "DM") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }

            else if (activeFilter === "CAL") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }
        }

        else if (view === "PEOPLE") {
            if (activeFilter === "FRIENDS") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }

            else if (activeFilter === "BLOCKED") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }

            else if (activeFilter === "REQUEST") {
                message.image = "";
                message.title = "";
                message.description = "";
                message.button = "";
            }
        }
        */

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
                    title: "Nobody invited you to anything yet...",
                    description: "Check out the few things you actually got into",
                    button: {
                        text: "Accepted events",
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
                    PubSub.publish(matchedMessage.button.event);
                });
            }

            this.shadowRoot.appendChild(btn);
        }
    }

    disconnectedCallback() {


    }
}
window.customElements.define("no-results-found", noResultsFound);
