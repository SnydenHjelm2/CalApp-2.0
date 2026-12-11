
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

        const view = this.dataset.view;
        const activeFilter = this.dataset.activeFilter;
        const filters = EVENTS.FILTER[view];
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

        let object = {
            HOME: {
                UPCOMING: {
                    message.image = "";
                    message.title = "";
                    message.description = "";
                    message.button = "";
                },
                INVITED: {},
                HOSTING: {},
            },
            CALS: {
                ALL: {},
                PRIVATE: {},
                PUBLIC: {},
            },
            SEARCH: {
                EVENT: {},
                CAL: {},
                USER: {},
            },
            CHAT: {
                ALL: {},
                DM: {},
                CAL: {},
            },
            PEOPLE: {
                FRIENDS: {},
                BLOCKED: {},
                REQUEST: {},
            },
        }

        this.shadowRoot.innerHTML = `<p>${message}</p>`;

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href=${this.cssPathMain}>
            <link rel="stylesheet" href=${this.cssPathComponent}>

            <img src="${message.image}">
            <h2>${message.title}</h2>
            <p>${message.description}</p>
            <text-button>${message.button}</text-button>
        `;
    }

    disconnectedCallback() {


    }
}
window.customElements.define("no-results-found", noResultsFound);
