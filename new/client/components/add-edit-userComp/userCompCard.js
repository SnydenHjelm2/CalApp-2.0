import { EVENTS } from "../../core/store/events.js";
import { PubSub } from "../../core/store/pubsub.js";
import { personWidget } from "../person-widget/personWidget.js";
import { ButtonWithText } from "../button-with-text.js" // obs kan bli fel när nån lägger komp i en mapp

/** ATT GÖRA
 * Kryss- och add-knappen har ingen klickhanterare.

**/

 class MiniUserCard extends HTMLElement {
    constructor(){
        super();

        this.attachShadow({mode: 'open'});
        
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="/components/add-edit-userComp/userCompCard.css">
        `;
    }

    connectedCallback(){
        this.render();
    }

    render(){
        const type = this.getAttribute("type");
        let card;
        const mode = this.getAttribute("mode"); // Vet ej om vi ska ha type eller mode
       
        // tillfälligt för att kunna testa korten: <mini-user-card mode="edit"> / mode="add"
        if(mode === "edit"){
            card = this.buildUserEditCard();
        } else if(mode === "add"){
            card = this.buildUserAddCard();
        }

        if(card){
            this.shadowRoot.appendChild(card);
        }
    }


    // bygger kort med dropDown meny samt kryss 
    buildUserEditCard(){
        const backG = document.createElement("div");
        backG.classList.add("card");

        //customComp 
        let personWidgetEl = document.createElement("person-widget");
        
        // div för Namn o email
        const nameEmailContainer = document.createElement("div");
        nameEmailContainer.classList.add("nameEmail");
        const nameH3 = document.createElement("h3");
        const nameEmail = document.createElement("p");
        nameH3.textContent = this.getAttribute("name") ?? "";
        nameEmail.textContent = this.getAttribute("email") ?? "";

        //dropDown 
        const alternatives = ["Edit", "View"]; // kankse fler,  kanske inte ska vara hårdkodad. Kanske ska hämtas från state? canAll, canAddEvent, canPostMsg och canAddUser är i json
        const select = document.createElement("select");
        select.id = "authority"; 
        select.classList.add("authority");
        for (const alt of alternatives){ // kan ändras till in om det obj istället för array
            const option = document.createElement("option");
            option.value = alt.toLowerCase();
            option.textContent = "Can " + alt.toLowerCase(); // "Can edit" / "Can view" som i designen
            select.appendChild(option);
        }

        //const cancelButton = document.createElement() // customComp inte skapat än 
        // tillfällig vanlig knapp med kryss tills customComp finns
        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.classList.add("cancel-button");
        cancelButton.setAttribute("aria-label", "Remove");
        cancelButton.textContent = "x";

        nameEmailContainer.append(nameH3, nameEmail);
        backG.append(personWidgetEl, nameEmailContainer, select, cancelButton); // obs lägg till cancelbutton när den finns

        return backG;
    }

    buildUserAddCard(){
        const backG = document.createElement("div");
        backG.classList.add("card");

        //customComp 
        let personWidgetEl = document.createElement("person-widget");
        
        // div för Namn o email
        const nameEmailContainer = document.createElement("div");
        nameEmailContainer.classList.add("nameEmail");
        const nameH3 = document.createElement("h3");
        const nameEmail = document.createElement("p");
        nameH3.textContent = this.getAttribute("name") ?? "";
        nameEmail.textContent = this.getAttribute("email") ?? "";

        const addButton = document.createElement("button-with-text"); // kanske 
        addButton.setAttribute("text","add");
        addButton.classList.add("add-button");

        nameEmailContainer.append(nameH3, nameEmail);
        backG.append(personWidgetEl, nameEmailContainer, addButton);  

        return backG;
    }
}

customElements.define('mini-user-card', MiniUserCard);