//Import PubSub and components needed
import "../../components/filterBar/filterBar.js";
import "../../components/searchBar/searchBar.js";
import "../../components/eventList/eventList.js";
import { PubSub } from "../core/store/pubsub.js";
import { store } from "../core/store/store.js";
import { EVENTS } from "../core/store/events.js";

export class homeView extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });

        // Hämta data från store (om den behövs)
        this.data = store.getState();

        //Hämtar alla filter samt sätter default aktivt filter till upcomin
        this.filters = EVENTS.FILTER.HOME;
        this.activeFilter = EVENTS.FILTER.HOME.UPCOMING;

        // CSS
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="../vars.css">
            <link rel="stylesheet" href="/style.css">
        `;
    }

    connectedCallback() {
        // Börja lyssna på filterhändelser
        this.sub();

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
            <search-bar></search-bar>
            <event-list></event-list>
        `;
    }

    sub() {
        // Lyssna när användaren väljer Upcoming
        PubSub.subscribe(EVENTS.FILTER.HOME.UPCOMING, () => {
            this.handleFilterChange(EVENTS.FILTER.HOME.UPCOMING);
        });

        // Lyssna när användaren väljer Invited
        PubSub.subscribe(EVENTS.FILTER.HOME.INVITED, () => {
            this.handleFilterChange(EVENTS.FILTER.HOME.INVITED);
        });

        // Lyssna när användaren väljer Hosting
        PubSub.subscribe(EVENTS.FILTER.HOME.HOSTING, () => {
            this.handleFilterChange(EVENTS.FILTER.HOME.HOSTING);
        });
    }

    handleFilterChange(eventName) {
        this.activeFilter = eventName;

        // Skicka vidare valt filter till EventList
        this.pubevent(EVENTS.EVENT_LIST.HOME.FILTER, {
            filter: eventName
        });
    }

    pubevent(eventName, data = null) {
        PubSub.publish(eventName, data, true);
    }

    disconnectedCallback() {

    }
}

customElements.define("home-view", homeView);
