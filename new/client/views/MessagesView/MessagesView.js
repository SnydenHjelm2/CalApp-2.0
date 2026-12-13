import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { EVENTS } from "../../core/store/events.js";

export class MessagesView extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });

        // Hämta data från store (om den behövs)
        this.data = store.getState();
        this.render();
    }

    connectedCallback() {
        this.sub();
    }

    render() {

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="assets/vars.css">
            <link rel="stylesheet" href="views/MessagesView/style.css">

            <filter-bar filterGroup="CHAT"></filter-bar>
            <search-bar context="CHAT"></search-bar>
            <convo-list></convo-list>
        `;
    }

    sub() {

    }

}

customElements.define("messages-view", MessagesView);
