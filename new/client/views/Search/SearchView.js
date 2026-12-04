//Import PubSub and components needed
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { EVENTS } from "../../core/store/events.js";
import { apiRequest } from "../../services/api.js";
import { SearchList } from "./SearchList.js";

export class SearchView extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });

        // Hämta data från store (om den behövs)
        this.data = store.getState();

        //Hämtar alla filter samt sätter default aktivt filter till upcomin
        this.filters = EVENTS.FILTER.SEARCH;
        this.activeFilter = EVENTS.FILTER.SEARCH.EVENT;
        this.db = store.getState();

        // CSS
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="./assets/vars.css">
            <link rel="stylesheet" href="./assets/style.css">
            <link rel="stylesheet" href="./views/Search/style.css">
        `;

        this.unsubscribe = [];
    }

    connectedCallback() {
        // Börja lyssna på filterhändelser
        this.sub();

        // Rendera innehållet
        this.render();
    }

    render() {
        this.shadowRoot.innerHTML += `
            <filter-bar filterGroup="SEARCH"></filter-bar>
            <search-bar context="SEARCH" data-resource="${this.db}"></search-bar>
            <button-with-text text="Add", data-action="add-user", data-event="button::user::add" data-user-id=" [insert user id] "></button-with-text>
            <button-with-text text="Create", data-action="create", data-event="${EVENTS.API.REQUEST.SENT}" url="calendar", payload="sumthin"></button-with-text>
            <button-with-icon iconType="add" data-action="add" data-event="${EVENTS.BUTTON.USER.ADD}"></button-with-icon>
            <button-with-icon iconType="close" data-action="close" data-event="${EVENTS.POPUP.CLOSE.CAL}"></button-with-icon>
            <button-with-icon iconType="chat" data-action="open-chat" data-event="${EVENTS.VIEW.CHAT}"></button-with-icon>
            <search-list></search-list>
        `;
        
    }

    sub() {
        let subscription1 = PubSub.subscribe(EVENTS.FILTER.SEARCH.CAL, () => this.getResource("search cals", "calendars"));
        let subscription2 = PubSub.subscribe(EVENTS.FILTER.SEARCH.EVENT, () => this.getResource("search events", "events"));
        let subscription3 = PubSub.subscribe(EVENTS.FILTER.SEARCH.USER, () => this.getResource("search users", "users"));

        this.unsubscribe.push(subscription1, subscription2, subscription3);
        console.log(this.unsubscribe);
    }

    async getResource(action, resource){
        console.log("getting resource");
        await apiRequest(action, resource, "GET");
        PubSub.subscribe(EVENTS.API.RESPONSE.RECEIVED.SUCCESS, (data) => {
            if (data.action == action) {
                this.db = data.reso;
                
            }
        })
        PubSub.subscribe(EVENTS.API.RESPONSE.RECEIVED.FAILED, (data) => {
            if (data.action == action) {
                this.db = store.getState().filter(x=> x[resource]);
            }
        })
    }



    pubevent(eventName, data = null) {
        PubSub.publish(eventName, data, true);
    }

    disconnectedCallback() {

    }
}

customElements.define("search-view", SearchView);