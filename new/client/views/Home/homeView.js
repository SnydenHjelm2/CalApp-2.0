//Import PubSub and components needed
import "../../components/filterBar/filterBar.js";
import "../../components/searchBar/searchBar.js";
import "../../components/eventList/eventList.js";

export class homeView extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });

        // CSS
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/assets/vars.css">
            <link rel="stylesheet" href="/views/Home/style.css">
        `;
    }

    connectedCallback() {
        // Rendera innehållet
        this.render();
    }

    render() {
        let content = this.shadowRoot.querySelector("content");
        content.innerHTML = `
            <filter-bar filterGroup="HOME"></filter-bar>
            <search-bar context="HOME"></search-bar>
            <event-list></event-list>
        `;
    }
}

customElements.define("home-view", homeView);
