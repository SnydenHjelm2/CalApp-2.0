//Import PubSub and components needed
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
        this.shadowRoot.innerHTML = `
            <filter-bar filterGroup="HOME"></filter-bar>
            <search-bar context="HOME"></search-bar>
            <event-list></event-list>
        `;
    }
}

customElements.define("home-view", homeView);
