/* 


    hämta hela state 
    members är är inte en siffra utan en lista, users_calenders i state som har relation mellan user o cal

    * Nytt
    vad händer om event / cal försvinner men inte är synlig? Borde inte det ändras eller visas med css
    Listan måste hålla kolla på ändringar av kort för att hålla de sorted
    Listan måste kontrollera om nytt event kommer med i state o sedan skapa det

*/
import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js"; 

const MONTHS = ["Jan","Feb","Mar","Apr","Maj","Jun","Jul","Aug","Sep","Okt","Nov","Dec"];

const REQUIRED = {
    event: ["eventId", "calId", "date", "title", "time", "group"],
    cal:   ["calId", "title", "creator", "members"]
};

const KEY = { event: "events", cal: "calendars" };
const ID_ATTR = { event: "eventId", cal: "calId" };

export class Card extends HTMLElement {

    constructor(){
        super();
        this.attachShadow({mode : 'open'});

        this.refs = null;
        this.shown = null;
        this.unsubs = [];

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/compontents/cardCE/cardCE.css">
        `;
    }

    connectedCallback(){
        this.render();
        this.unsubscribe = store.subscribe(KEY[this.getAttribute("type")], (list) => {
            this.onStoreUpdate(list);
        });
    }

    disconnectedCallback() {
        if (this.unsubscribe) this.unsubscribe();
    }

    onStoreUpdate(list){
        const type = this.getAttr("type");
        const record = list.find(item => item.id === this.getAttribute(ID_ATTR[type]));

        if (!record || record.isDeleted) {
            this.remove();
        return;
        }


        const next = this.toDisplay(record);
        const changed = Object.keys(next).some(key => next[key] !== this.shown[key]);
        if (!changed) return;
        this.shown = next;
        this.applyValues();
    }

    toDisplay(record) {
        if (this.getAttribute("type") === "event") {
            return { title: record.name, date: record.date, time: record.time };
        }
        return { title: record.name };
    }

    render(){
        if (this.shadowRoot.querySelector(".card")) return; // redan renderad

        const type = this.getAttribute('type');
        let card;

        const allTrue = this.checkAllAttributes();
        if (allTrue){
            if (type === 'event'){
                card = this.buildEvent();
            }
            else if (type === 'cal') {
                card = this.buildCal();
            }  
        } else {
            return; // om attr är undefined 
        }

        this.shadowRoot.appendChild(card);

        card.addEventListener('click', () => {
            if (type === 'event') {
                this.publishEvent();
            } else {
                this.publishCal();
            }
        });
    }

    checkAllAttributes(){
        const type = this.getAttribute("type");
        const required = REQUIRED[type];
        if (!required) {
            console.log("card-ce: okänd type:", type);
            return false;
        }

        const missing = required.filter(attr => !this.hasAttribute(attr));
        if (missing.length > 0) {
            console.log(`card-ce (${type}) saknar attribut:`, missing);
            return false;
        }

        return true;
    }

    applyValues() {
        if (this.getAttribute("type") === "event") {
            const [, m, d] = this.shown.date.split("-");
            const { textCLD, h3Middle, textMiddle } = this.refs;
            textCLD.replaceChildren(String(Number(d)), document.createElement("br"), MONTHS[Number(m) - 1]);
            h3Middle.textContent = this.shown.title;
            textMiddle.replaceChildren(this.shown.time, document.createElement("br"), this.getAttribute("group"));
        } else {
            this.refs.h3Cal.textContent = this.shown.title;
            this.refs.textCal.textContent = `${this.getAttribute("creator")} · ${this.getAttribute("members")} medlemmar`;
        }
    }

    getAttr(attrString) {
        return this.getAttribute(attrString);
    }

    buildEvent(){

        const date = this.getAttribute("date");
        const [y, m, d] = date.split("-");
        
        const cardBackg = document.createElement('div');
        cardBackg.classList.add('card', 'cardEvent');
        cardBackg.setAttribute("type", "event");

        const cardLeftDiv = document.createElement('div');
        cardLeftDiv.classList.add('cardLeft');

        const textCLD = document.createElement('p');

        const cardMiddleDiv = document.createElement('div');
        cardMiddleDiv.classList.add('cardMiddle');

        const h3Middle = document.createElement('h3');
        
        const textMiddle = document.createElement('p');

        const cardRightDiv = document.createElement('div');
        cardRightDiv.classList.add('cardRight');

        cardLeftDiv.append(textCLD);
        cardMiddleDiv.append(h3Middle, textMiddle);
        cardBackg.append(cardLeftDiv, cardMiddleDiv, cardRightDiv);

        this.refs = { textCLD, h3Middle, textMiddle };
        this.shown = {
            title: this.getAttribute("title"),
            date: this.getAttribute("date"),
            time: this.getAttribute("time")
        };
        this.applyValues();
        return cardBackg;
    }
    
    buildCal() {

        const cardBackg = document.createElement('div');
        cardBackg.classList.add('card', 'cardCal');
        cardBackg.setAttribute("type", "cal");

        const cardMiddleDiv = document.createElement('div');
        cardMiddleDiv.classList.add('cardMiddle');

        const h3Cal = document.createElement('h3');
        const textCal = document.createElement('p');

        const cardRightDiv = document.createElement('div');
        cardRightDiv.classList.add('cardRight');

        cardMiddleDiv.append(h3Cal, textCal);
        cardBackg.append(cardMiddleDiv, cardRightDiv);

        this.refs = { h3Cal, textCal };
        this.shown = { title: this.getAttribute("title") };
        this.applyValues();
        return cardBackg;
    }

    publishEvent(){
        console.log("Hej");
        PubSub.publish(EVENTS.POPUP.OPEN.EVENT, {calId: this.getAttr("calId"), eventId: this.getAttr("eventId")}); // ett för eventVy
    }


    publishCal() {
        PubSub.publish(EVENTS.POPUP.OPEN.CAL, {calId: this.getAttr("calId")}); // ett för calsVy
    }
}

customElements.define('card-ce', Card);