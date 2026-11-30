//Import PubSub and components needed
import "../../components/filterBar/filterBar.js";
import "../../components/searchBar/searchBar.js";
import "../../components/eventList/eventList.js";
import { PubSub } from "../core/store/pubsub.js";
import { store } from "../core/store/store.js";
import { events } from "../core/store/events.js";

export class homeView extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.sub();

        //Optional if needed
        this.data = store.getState();

        //Use a separate CSS file, link it in the shadowRoots innerHTML
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="../vars.css">
            <link rel="stylesheet" href="/style.css">
        `;

        this.render();
    }

    render() {
        //Render HTML (via createElement)
        let main = document.createElement("main");
        main.innerHTML = `
        <filter-bar filterGroup="HOME"></filter-bar>
        <search-bar></search-bar>
        <event-list></event-list>
        `

        document.body.appendChild(main);
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor
        PubSub.subscribe("change:view", (data) => {
            if (data.url === "/home") {
                this.render();
            }
        })

        PubSub.subscribe("change:page", (data) => {
            if (data.page === "home") {
                this.render();
            }
        })
    }

    connectedCallback() {
        this.shadowRoot.addEventlistener("click", () => {
            let type = this.getAttribute("type");
            if (type === "create") this.create();
        });
    }

    disconnectedCallback() {

    }

    pubevent() {
        //Publish appropriate event
        PubSub.publish("event::name");
    }
}

customElements.define("home-view", homeView);