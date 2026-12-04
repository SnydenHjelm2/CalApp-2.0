import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { store } from "../../core/store/store.js"; 

const MONTHS = ["Jan","Feb","Mar","Apr","Maj","Jun","Jul","Aug","Sep","Okt","Nov","Dec"];

const REQUIRED = {
    event: ["eventId", "calId", "date", "title", "time", "group"],
    cal:   ["calId", "title", "creator", "members"]
};


/* 
    ändringar som sker hur löser vi det?? lyssnare på event editNågot går till state eventnyckel sub på state
    när kort försvinner vad händer då?? 
    lyssnar jag finns jag ens? EJ BORT annars uppdate

    hämta hela state 
    members är är inte en siffra utan en lista, users_calenders i state som har relation mellan user o cal

*/
export class Card extends HTMLElement {

    constructor(){
        super();
        this.attachShadow({mode : 'open'});

        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/compontents/cardCE/cardCE.css">
        `;
    }

    connectedCallback(){
        this.render();
    }

    disconnectedCallback(){} // behövs inte den för att ta bort ifall vy byts?? 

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

    getAttr(attrString) {
        return this.getAttribute(attrString);
    }

    buildEvent(){

        const state = store.getState(); // kanske inte 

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

        // //test html <card-ce type="event" id="e1" date="2026-12-02" title="Try bouldering Triangeln" time="11:20" group="Bucketlist gang"></card-ce>
        textCLD.innerHTML = `${Number(d)}<br>${MONTHS[Number(m) - 1]}`;
        h3Middle.textContent = this.getAttribute('title');
        textMiddle.innerHTML = `${this.getAttribute('time')}<br>${this.getAttribute('group')}`;

        return cardBackg;
    }
    
    buildCal() {

        const state = store.getState(); // kanske inte 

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

        h3Cal.textContent = this.getAttribute('title');
        textCal.textContent = `${this.getAttribute('creator')} · ${this.getAttribute('members')} medlemmar`;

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