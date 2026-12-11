
//Import PubSub and components needed
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";


/* 
    activeView hämtas från attributet på komponenten,
    VIEW komponenten som visas måste ha <filter-bar> komponenten
    i sin innerHTML. Se även connectedCallBack
*/


export class FilterBar extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });


        this.currentViewComponentTag = null;
        this.filters = {};
        this.data = store.getState();
    }

    render() {
        const filterButtons = Object.entries(this.filters)
            .map(([key, eventName], index) => `               
                <button data-event="${eventName}" class="${index === 0 ? "active" : ""}">
                    ${key.toLocaleLowerCase()}
                </button>
            `)
            .join("");

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/components/FilterBar/FilterBar.css">

           ${filterButtons}
        `;
        /* 
                key får filters key, exempelvis UPCOMING.
                eventName får motsvarande value - exempelvis filter::home::upcoming
        */
    }

    connectedCallback() {
        const activeView = this.getAttribute("filterGroup"); //  filterGroup="SEARCH" --> för att veta
        console.log("active view for filter: " + activeView);

        this.filters = EVENTS.FILTER[activeView]; // ex: filters = HOME
        /* FILTER: { 
            HOME: {
                UPCOMING: "filter::home::upcoming",
                INVITED: "filter::home::invited",
                HOSTING: "filter::home::hosting",
        },*/
        this.render();
        this.sub();

        this.shadowRoot.addEventListener("click", this.onClick);

        const firstEvent = Object.values(this.filters)[0]; // ex: UPCOMING "filter::home::upcoming"
        if (firstEvent) {
            PubSub.publish(firstEvent); // Pubbar event när filter-bar laddar in
        }
    }
    disconnectedCallback() {
        this.shadowRoot.removeEventListener("click", this.onClick);
    }

    sub() {
        for (const [key, eventName] of Object.entries(this.filters)) {
            PubSub.subscribe(eventName, () => this.setActiveButton(eventName)); // Markera knapp
        }
    }

    onClick = (event) => {
        const button = event.target.closest("button[data-event]");
        if (!button) return;
        //för tillfälligt testa hur popup funkar
        //kommentera bort det när behövs fungerande filterbar
        PubSub.publish(EVENTS.POPUP.OPEN.EVENT, {calId: "calId", eventId: "690000000008c"}); // ett för eventVy
        //PubSub.publish(EVENTS.POPUP.OPEN.EVENT, {calId: "calId", eventId: "690000000000a"}); // ett för eventVy

        // PubSub.publish(button.dataset.event, null, true); // filter::x::x // filter::home::upcoming

    }

    setActiveButton(activeEventName) {
        const buttons = this.shadowRoot.querySelectorAll("button[data-event]");

        for (const butt of buttons) {   // För varje knapp, toggla class "active" OM attr "data-event" är samma som parametern ("filter::x::x")
            const isActive = butt.dataset.event === activeEventName;
            butt.classList.toggle("active", isActive);
        }
    }
}
customElements.define("filter-bar", FilterBar)


