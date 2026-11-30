
import { PubSub } from "../store/pubsub.js";
import { store } from "../store/store.js";
import { apiRequest } from "../../services/api.js";
import { EVENTS } from "../../core/store/events.js";

class SearchBar extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.sub();
        this.resource = getResource()
        this.context;

        //Use a separate CSS file, link it in the shadowRoots innerHTML
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/style.css">
            <link rel="stylesheet" href="/searchStyle.css">
        `;

        this.render();
    }

    render() {
        let searchBar = document.createElement("input");
        searchBar.type = "search";
        searchBar.placeholder = `Search ${this.context}...`;
        searchBar.classList.add("search-bar");
        searchBar.addEventListener("change", (e) => {
            this.search(e.target.value);
        })
        this.shadowRoot.append(searchBar);
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor
    }

    async connectedCallback() {
        //exvis "users", "calendars", "events"
        this.context = this.dataset.searchContext;
        this.resource = getResource(context);
        this.render();
    }

    async getResource(resource){
            let usersEvents = store.getState().events;
            try {
                let data = await apiRequest(resource, "GET");
                PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.SUCCESS, { resource, data }, true);
                PubSub.publish(EVENTS.SEARCH[this.context.toUpperCase()], Object.assign(data, usersEvents))
            } catch (error) {
                PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.FAILED, { resource, error: error.message }, true)
            }
            
            PubSub.publish(EVENTS.SEARCH[this.context.toUpperCase()], usersEvents);
    }

    search(input){
        const q = input.trim().toLowerCase();
        const results = this.resource.filter(x => {
            x.name?.toLowerCase().includes(q) ||
            x.tags?.some(t => t.toLowerCase().includes(q));
        })
        PubSub.publish(EVENTS.SEARCH[this.context.toUpperCase()], results);
    }

    disconnectedCallback() {
        
    }


}

customElements.define("search-bar", SearchBar);
