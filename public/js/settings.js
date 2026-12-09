async function init(){
    const response = await fetch('/getCurrentWiki')
        if (!response.ok){
            throw new Error('Failed to fetch wiki names')
        }
        const currentWiki = await response.json()

        document.getElementById("header").textContent = currentWiki + " Settings"

        const wikiFontRequest = await fetch('/currentWikiFont')
        const font = await wikiFontRequest.json()
        document.getElementById("headerFont").value = font.wikiFont

        const wikiColorPull = await fetch('/currentWikiColor')
        const wikiColor = await wikiColorPull.json()
        document.getElementById("colorPicker").value = wikiColor.color

}

init()

async function submitImages(){
    try{
        const background = document.getElementById("background-image").files[0];
        const logo = document.getElementById("logo-upload").files[0];

        if (!background || !logo) {
            throw new Error("Both a background image and a logo are required to submit.");
        }

        const formData = new FormData();

        if (background) {
            formData.append("files", background);
        }

        if (logo) {
            formData.append("files", logo);
        }

        const response = await fetch("/uploadImage", {
            method: "POST",
            body: formData
        });

        const result = await response.json();
        const filenames = result.files

        await fetch('/saveWikiImages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                filenames: filenames
            })
        });

        window.alert("Background image and logo saved!")
        window.location.href='/wiki%20settings'
    } catch (err){
        alert(err)
    }
    
    
}

async function submitFont(){
    try{
        const chosenFont = document.getElementById("headerFont").value
        if (chosenFont != "") {
            await fetch('/saveFont', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    font: chosenFont
                })
            })
            window.alert("Font successfully changed!")
            window.location.href='/wiki%20settings'
        } else {
            window.alert("Choose a font to submit")
        }
    } catch (err){
        alert(err)
    }
    
    
}

async function submitColor(){
    try{
        console.log(document.getElementById("colorPicker").value)
        const chosenColor = document.getElementById("colorPicker").value
        await fetch('/saveColor', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                color: chosenColor
            })
        })
        window.alert("Color successfully changed!")
        window.location.href='/wiki%20settings'
    } catch (err){
        alert(err)
    }
    
    
}