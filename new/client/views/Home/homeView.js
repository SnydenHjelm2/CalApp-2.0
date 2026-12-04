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
            <link rel="stylesheet" href="/vars.css">
            <link rel="stylesheet" href="/style.css">
        `;
    }

    connectedCallback() {
        // Rendera innehållet
        this.render();
    }

    render() {
        //Letar efter main, om inte finns, skapar en ny
        let main = this.shadowRoot.querySelector("main");
        if (!main) {
            main = document.createElement("main");
            this.shadowRoot.appendChild(main);
        }

        main.innerHTML = `
            <filter-bar filterGroup="HOME"></filter-bar>
            <search-bar context="HOME"></search-bar>
            <event-list></event-list>
        `;
    }
}

customElements.define("home-view", homeView);
