
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { apiRequest } from "../../services/api.js";


const FILTER_RESOURCES = {
    HOME:   { default: ["events"] },
    CALS:   { default: ["calendars"] },
    SEARCH: { default: ["events"], EVENT: ["events"], CAL: ["calendars"], USER: ["users"] },
    CHAT:   { default: ["users", "calendars"], ALL: ["users", "calendars"], CAL: ["calendars"], DM: ["users"] },
};

const LABELS = { events: "events", calendars: "calendars", users: "users" };

export class SearchBar extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.sub();
        this.resource;
        this.context;
        this.searchResult;
        this.input;

        //Use a separate CSS file, link it in the shadowRoots innerHTML
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="./assets/style.css">
            <link rel="stylesheet" href="./components/SearchBar/searchStyle.css">
        `;
    }

    render() {
        let searchWrapper = document.createElement("div");
        searchWrapper.classList.add("search-wrapper");
        
        this.input = document.createElement("input");
        this.input.type = "search";
        this.input.classList.add("search-bar");
        

        const button = document.createElement("button");
        button.type = "button";                       // utan form är "button" rätt typ
        button.classList.add("search-button");
        button.setAttribute("aria-label", "Search");
        const icon = document.createElement("span");
        icon.ariaHidden = true;
        icon.classList.add("search-icon");
        button.appendChild(icon);
        searchWrapper.append(this.input, button);
        this.shadowRoot.appendChild(searchWrapper)

        button.addEventListener("click", () => {
            console.log("click");
            this.search(this.input.value);
        })
    }

    sub() {
        const filters = EVENTS.FILTER[this.context];
        const map = FILTER_RESOURCES[this.context];
        if (!filters || !map) return;

        for (const [key, eventName] of Object.entries(filters)) {
            PubSub.subscribe(eventName, () => this.setResources(map[key] ?? map.default));
        }
        this.setResources(map.default);
    }

    setResources(resources) {
        this.resources = resources;
        const label = resources.map(r => LABELS[r]).join(" or ");
        this.input.placeholder = `Search ${label}...`;
    }
                
    connectedCallback() {
        this.context = this.getAttribute("context");
        this.resource = this.dataset.resource;
        console.log(this.resource);
        this.render();
        this.sub();
    }


    async search(input){
        const q = input.trim().toLowerCase();
        console.log(q)
        const searchAction = `Search action in: ${this.context}`;
        const req = await apiRequest(searchAction, `${this.resources[0]}`, "GET");
        /*PubSub.subscribe(EVENTS.API.RESPONSE.RECEIVED, (data) => {
            if (searchAction == data.action) {
                console.log("In if")
                const results = data.body.filter(x => x.name.includes(q));
                console.log(results);
                if (results) {
                    if (this.context != "SEARCH") {
                        PubSub.publish(EVENTS.SEARCH.RESULT[this.context.toUpperCase()], results);
                    } else {
                        PubSub.publish
                    }
                } else {
                    PubSub.publish(EVENTS.SEARCH.RESULT[this.context.toUpperCase()], {results: "Not found"});
                }
            }
        })*/
        if (req.statusText = "OK") {
            const results = req.body.filter(x => x.name.toLowerCase().includes(q));
            if (results) {
                PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], results, true);
            } else {
                PubSub.publish(EVENTS.SEARCH.RESULT[this.resources[0].toUpperCase()], {results: "Not found"}, true);
            }
        } else {
            console.log(req);
        }
        
        
    }

    disconnectedCallback() {
        
    }


}

customElements.define("search-bar", SearchBar);

//<search-bar context="HOME / CALENDARS / CHAT / etc." >