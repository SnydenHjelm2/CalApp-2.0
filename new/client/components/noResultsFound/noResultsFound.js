
export class noResultsFound extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.cssPathMain = "assets/vars.css";
        this.cssPathComponent = "/noResultsFound.css";

    }

    connectedCallback() {
        //TODO lägga alla if-satser i ett objekt
        //TODO felsöka homeView, eventList och noResultsFound

        const view = this.getAttribute("view");
        const activeFilter = this.getAttribute("activeFilter");
        const filters = EVENTS.FILTER[view];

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
                    button: "Browse public events",
                },
                INVITED: {
                    image: "",
                    title: "Nobody invited you to anything yet...",
                    description: "Check out the few things you actually got into",
                    button: "Accepted events",
                },
                HOSTING: {
                    image: "",
                    title: "Too lazy to host anything?",
                    description: "Stop waiting around and make your own plans",
                    button: "Create event",
                },
            },
            CALS: {
                ALL: {
                    image: "",
                    title: "Your schedule is a complete void",
                    description: "Try organizing your chaotic life for once :)",
                    button: "Create calendar",
                },
                PRIVATE: {
                    image: "",
                    title: "No secret plans yet?",
                    description: "Hide your shady business in a private calendar :)",
                    button: "Create private calendar",
                },
                PUBLIC: {
                    image: "",
                    title: "You're not part of any public calendars",
                    description: "Go lurk on what everyone else is doing",
                    button: "Browse calendars",
                },
            },
            SEARCH: {
                EVENT: {
                    image: "",
                    title: "Nada. Nothing. Zero events found.",
                    description: "Maybe you made that up?",
                    button: "",
                },
                CAL: {
                    image: "",
                    title: "No calendars match whatever you just typed",
                    description: "Try spelling it right next time",
                    button: "",
                },
                USER: {
                    image: "",
                    title: "That person doesn't exist... at least not here",
                    description: "Are you sure you didn't imagine them?",
                    button: "",
                },
            },
            CHAT: {
                ALL: {
                    image: "",
                    title: "Crickets... nobody is talking to you",
                    description: "Go slide into some DMs",
                    button: "",
                },
                DM: {
                    image: "",
                    title: "No chats found",
                    description: "Looks like you're talking to ghosts",
                    button: "",
                },
                CAL: {
                    image: "",
                    title: "No group chats found",
                    description: "Guess you got left out of the group chat...",
                    button: "",
                },
            },
            PEOPLE: {
                FRIENDS: {
                    image: "",
                    title: "You have no friends...",
                    description: "Uhuh how sad",
                    button: "Go find some friends",
                },
                BLOCKED: {
                    image: "",
                    title: "Seems like you dont hate anyone :)",
                    description: "Want to block some users?",
                    button: "Search users to block",
                },
                REQUEST: {
                    image: "",
                    title: "Sorry, nobody wants to be your friend...",
                    description: "View your current boring friends",
                    button: "View friends",
                },
            },

        }

        const matchedMessage = AVAILABLE_MESSAGES[view]?.[activeFilter];

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href=${this.cssPathMain}>
            <link rel="stylesheet" href=${this.cssPathComponent}>

            <img src="${matchedMessage.image}">
            <h2>${matchedMessage.title}</h2>
            <p>${matchedMessage.description}</p>
            <text-button>${matchedMessage.button}</text-button>
        `;
    }

    disconnectedCallback() {


    }
}
window.customElements.define("no-results-found", noResultsFound);
