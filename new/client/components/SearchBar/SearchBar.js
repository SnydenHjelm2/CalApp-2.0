
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js";
import { apiRequest } from "../../services/api.js";


export class SearchBar extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.sub();
        this.searchResult = this.getResource()
        this.resource;
        this.context;

        //Use a separate CSS file, link it in the shadowRoots innerHTML
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="./assets/style.css">
            <link rel="stylesheet" href="./components/SearchBar/searchStyle.css">
        `;

        this.render();
    }

    render() {
        let searchBar = document.createElement("input");
        searchBar.type = "search";
        searchBar.placeholder = `Search ${this.resource}...`;
        searchBar.classList.add("search-bar");
        this.shadowRoot.appendChild(searchBar);
    }

    sub() {
        //PubSub subscriptions go here, should be called in constructor
        
        //HOME
        if(this.context && this.context.toUpperCase() == "HOME"){
            const homeFilters = EVENTS.FILTER.HOME;
            for ([key, pubEvent] of Object.entries(homeFilters)) {
                PubSub.subscribe(homefilters[pubEvent], () => {
                    this.resource = "events";
                })
            }
        } else if (this.context && this.context.toUpperCase() == "CALS") {
            const calsFilters = EVENTS.FILTER.CALS;
            for ([key, pubEvent] of Object.entries(calsFilter)){
                PubSub.subscribe(calsFilters[pubEvent], () => {
                    this.resource = "calendars";
                })
            }
        } else if (this.context && this.context.toUpperCase() == "CHAT") {
            //Chat - users + calendars, users eller calendars
            const chatFilters = EVENTS.FILTER.CHAT;
            for ([key, pubEvent] of Object.entries(chatFilters)){
                let last = pubEvent.split("::")[2];
                let res;
                if (last == "all") {
                    res = "users, calendars";
                }
                if (last == "dm") {
                    res = "users";
                }
                if (last = "cal") {
                    res = "calendars"
                }
                PubSub.subscribe(chatFilters[pubEvent], () => {
                    this.resource = res;
                })
            }
        } else if (this.context && this.context == "SEARCH") {
            let filterSearchEvents = EVENTS.FILTER.SEARCH;
            for ([key , pubEvent] of Object.entries(filterSearchEvents)) {
                let last = pubEvent.split("::")[2];
                let res;
                if (last == "event") {
                    res = "events"
                }
                if (last == "cal") {
                    res = "calendars"
                }
                if (last == "user") {
                    res = "users";
                }
                PubSub.subscribe(filterSearchEvents[pubEvent], () => {
                    this.resource = res;
                })
            }
        } else {
            this.resource = "users";
        }
        

    }
                
    async connectedCallback() {
        this.context = this.getAttribute("context");
        if (this.context == "INVITE_PEOPLE") {
            this.resource = "users";
        }
    }

    async getResource(resource){
        if (this.context){
            if (this.context == "SEARCH") {
                let usersEvents = store.getState().events;
                try {
                    let data = await apiRequest(resource, "GET");
                    PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.SUCCESS, { resource, data }, true);
                    PubSub.publish(EVENTS.SEARCH[this.context.toUpperCase()], Object.assign(data, usersEvents))
                } catch (error) {
                    PubSub.publish(EVENTS.API.RESPONSE.RECEIVED.FAILED, { resource, error: error.message }, true)
                }
            }
            if (this.context == "INVITE_PEOPLE") {
                // Kolla kalender, hämta användarIdn
            }
            if(this.context == "EDIT_MEMBERS") {
                //Sök alla users? Filtrera utifrån state: users_users & users_calendars
            }
            if (this.context == "CHAT") {
                //Oklart vad det är som önskas här, men antar att man vill söka fram en användare man känner eller en calender-konvo
                if(resource == "users, calendars"){
                    let resources = resource.split(", ");
                    for (res of resources) {
                        //Hämta alla användare från users_users som inte är currentUser
                        let currUserId = store.getState().user.id;
                        let friendsUsersIds = store.getState().users_users.filter(x => x.userId1 == currUserId ? userId2 : userId1);

                        let usersCalendars = store.getState().filter(x=> x.users_calendars);

                    }
                }
            }
        } else {
            console.log("NOT");
        }


    }

    search(input){
        const q = input.trim().toLowerCase();
        const results = this.searchResult.filter(x => {
            x.name?.toLowerCase().includes(q) ||
            x.tags?.some(t => t.toLowerCase().includes(q));
        })
        PubSub.publish(EVENTS.SEARCH[this.context.toUpperCase()], results);
    }

    disconnectedCallback() {
        
    }


}

customElements.define("search-bar", SearchBar);

//<search-bar context="HOME / CALENDARS / CHAT / etc." >