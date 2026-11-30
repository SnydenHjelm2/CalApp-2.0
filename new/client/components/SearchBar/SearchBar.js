
import { PubSub } from "../store/pubsub.js";
import { store } from "../store/store.js";
import { apiRequest } from "../../services/api.js";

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
        let searchBar = document.createElement("input").type("search").placeholder("Search...");
        searchBar.classList.add("search-bar");
        searchBar.addEventListener("change", (e) => {
            this.search(e.target.values);
        })
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor
    }

    async connectedCallback() {
       this.context = this.dataset.searchContext;
        
        this.resource = getResource(context);

    }

    async getResource(resource){
            let usersEvents = store.getState().events;
            try {
                let data = await apiRequest(resource, "GET");
                PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.SUCCESS, { resource, data }, true);
                PubSub.publish(EVENTS.FILTER.SEARCH[this.context.toUpperCase()], Object.assign(data, usersEvents))
            } catch (error) {
                PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.FAILED, { resource, error: error.message }, true)
            }
            
            PubSub.publish(EVENTS.FILTER.SEARCH[this.context.toUpperCase()], usersEvents);
    }

    search(input){
        if (input) {
            PubSub.publish(EVENTS.FILTER.SEARCH[this.context.toUpperCase()], this.resource.filter(x => x.tags.filter(y => y.contains(input)) || x.name.filter(y => y.contains(input)));
        }
        return this.resource;
    }

    disconnectedCallback() {
        
    }


}

customElements.define("search-bar", SearchBar);
