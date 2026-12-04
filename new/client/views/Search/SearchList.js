//Maybe just for dev purposes

import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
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

        this.context = "events";
        this.main = document.createElement("div");
        this.main.id = "searchList";

        this.render();
    }

    render() {
        //Render HTML (via createElement)
        this.shadowRoot.appendChild(this.main);
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor
        PubSub.subscribe(EVENTS.FILTER.SEARCH.CAL, () => {
            this.context = "calendars";
            PubSub.subscribe(EVENTS.SEARCH.RESULT.CALENDARS, (data) => {
                if (data.results == "Not found"){
                    this.main.textContent = data.results;
                } else {
                    //Create elements from the data
                    this.renderCards(data);
                }

            })
        })
        PubSub.subscribe(EVENTS.FILTER.SEARCH.EVENT, () => {
            this.context = "events";
            PubSub.subscribe(EVENTS.SEARCH.RESULT.EVENTS, (data) => {
                console.log("SEARCHED EVENTS");
                if (data.results == "Not found"){
                    console.log("NOT FOUND")
                    this.main.textContent = data.results;
                } else {
                    //Create elements from the data
                    this.renderCards(data);
                }
            })
        })
        PubSub.subscribe(EVENTS.FILTER.SEARCH.USER, () => {
            this.context = "users";
            PubSub.subscribe(EVENTS.SEARCH.RESULT.USERS, (data) => {
                if (data.results == "Not found"){
                    this.main.textContent = data.results;
                } else {
                    //Create elements from the data
                    this.renderCards(data);
                }
            })
        })

    }

    async renderCards(data) {
        console.log("HELLO");
        for (let d of data) {
            let card = document.createElement("div");
            card.classList.add(`search-${this.context}`);
            let overallInfoBox = document.createElement("div");
            overallInfoBox.classList.add("oib");
            card.appendChild(overallInfoBox);

            if (this.context == "calendars") {
                let headline = document.createElement("p");
                headline.textContent = d.name;
                headline.fontWeight = "bold";
                overallInfoBox.appendChild(headline);

                let creatorP = document.createElement("p");
                let membersP = document.createElement("p");

                let uCs = apiRequest("search: get creators name",`users_calendars?calId=${d.calId}`, "GET");
                let creator = uCs.body.find(uC => uC.isCreator);
                if (creator) {
                    creatorP.textContent = creator.name;
                    overallInfoBox.appendChild(creatorP);
                }
                membersP.textContent = `${uCs.body.length} members`;
            }

            if (this.context == "events") {
                let dateBox = document.createElement("div");
                dateBox.classList.add("date");
                let dateP = document.createElement("p");
                let date = new Date(d.date);
                dateP.textContent = `${date.getDate()}\n${MONTHS[date.getMonth()]}`;
                dateBox.append(dateP);
                card.appendChild(dateBox);


                let headline = document.createElement("p");
                headline.textContent = d.name;
                headline.fontWeight = "bold";
                overallInfoBox.appendChild(headline);

                let timeP = document.createElement("p");
                timeP.textContent = d.time;
                overallInfoBox.appendChild(timeP);

                let calP = document.createElement("p");

                let cal = await apiRequest("search: get calendars name", `calendars?id=${d.calId}`, "GET");
                if (cal.body) {
                    calP.textContent = `${cal.body.name}`;
                    overallInfoBox.appendChild(calP);
                }

            }


            this.main.appendChild(card);
        }
    }

    connectedCallback() {
        this.sub();
        console.log("connected");
    }

    disconnectedCallback() {
        
    }

    pubevent() {
        //Publish appropriate event
        PubSub.publish("event::name");
    }
}
customElements.define("search-list", SearchList);