//Maybe just for dev purposes

import { PubSub } from "../../core/store/pubsub.js";
import { EVENTS } from "../../core/store/events.js";
import { apiRequest } from "../../services/api.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export class SearchList extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="./views/Search/style.css">
        `;

        this.unsubs = [];

        this.context = "events";
        this.id = "searchList";

        this.render();
    }

    render() {
        //Render HTML (via createElement)
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor
        this.unsubs.push(PubSub.subscribe(EVENTS.FILTER.SEARCH.CAL, () => {
            this.context = "calendars";
            this.shadowRoot.replaceChildren();
            this.unsubs.push(PubSub.subscribe(EVENTS.SEARCH.RESULT.CALENDARS, (data) => {
                //Create elements from the data
                this.renderCards(data);

            }))
        }));
        
        this.unsubs.push(PubSub.subscribe(EVENTS.FILTER.SEARCH.EVENT, () => {
            this.context = "events";
            this.shadowRoot.replaceChildren();
            this.unsubs.push(PubSub.subscribe(EVENTS.SEARCH.RESULT.EVENTS, (data) => {
                if (data.results == "Not found"){
                    console.log("NOT FOUND")
                    this.shadowRoot.textContent = data.results;
                } else {
                    //Create elements from the data
                    this.renderCards(data);
                }
            }))
        }))
        this.unsubs.push(PubSub.subscribe(EVENTS.FILTER.SEARCH.USER, () => {
            this.context = "users";
            this.replaceChildren();
            this.unsubs.push(PubSub.subscribe(EVENTS.SEARCH.RESULT.USERS, (data) => {
                if (data.results == "Not found"){
                    this.shadowRoot.textContent = data.results;
                } else {
                    //Create elements from the data
                    this.renderCards(data);
                }
            }))
        }))

    }

    renderCards(data) {
        if (this.context == "calendars") {

            for (let d of data) {
                let card = document.createElement("card-ce");
                card.setAttribute("type", "cal");
                card.setAttribute("calId", d.id);
                card.setAttribute("title", d.name);
                this.shadowRoot.appendChild(card);
            }
        }

        if (this.context == "events") {
            for (let d of data) {
                let card = document.createElement("card-ce");
                card.setAttribute("type", "event");
                card.setAttribute("eventId", d.id);
                card.setAttribute("title", d.name)
                card.setAttribute("date", d.date);
                card.setAttribute("time", d.time);
                this.shadowRoot.appendChild(card);
            }
        }

        if (this.context =="user") {
            //Skapa användarkort.
        }

    }

    connectedCallback() {
        this.sub();
        
    }

    disconnectedCallback() {
        this.unsubs.forEach(unsub => unsub());
    }

    pubevent() {
        //Publish appropriate event
        PubSub.publish("event::name");
    }
}
customElements.define("search-list", SearchList);