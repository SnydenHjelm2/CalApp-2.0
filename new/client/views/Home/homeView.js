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

        this.filters = EVENTS.FILTER.HOME;
        this.activeFilter = "filter::home::upcoming";

        this.unsubscribers = [];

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
        this.unsubscribers.push(
            PubSub.subscribe(EVENTS.FILTER.HOME.UPCOMING, () => {
                this.handleFilterChange(EVENTS.FILTER.HOME.UPCOMING);
            })
        );

        // Lyssna när användaren väljer Invited
        this.unsubscribers.push(
            PubSub.subscribe(EVENTS.FILTER.HOME.INVITED, () => {
                this.handleFilterChange(EVENTS.FILTER.HOME.INVITED);
            })
        );

        // Lyssna när användaren väljer Hosting
        this.unsubscribers.push(
            PubSub.subscribe(EVENTS.FILTER.HOME.HOSTING, () => {
                this.handleFilterChange(EVENTS.FILTER.HOME.HOSTING);
            })
        );
    }

    handleFilterChange(eventName) {
        this.activeFilter = eventName;

        console.log("HomeView mottog filter:", eventName);

        // Skicka vidare valt filter till EventList
        this.pubevent(EVENTS.EVENT_LIST.HOME.FILTER, {
            filter: eventName
        });
    }

    pubevent(eventName, data = null) {
        PubSub.publish(eventName, data, true);
    }

    unsubscribe() {
        this.unsubscribers.forEach(unsubscribe => unsubscribe());

        this.unsubscribers = [];
    }

    disconnectedCallback() {
        this.unsubscribe();
    }
}

customElements.define("home-view", homeView);
