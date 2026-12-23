<!-- This becomes the readme of the skin in a new repository, see .github/workflows/setup.yml. -->
# {name}

<!-- next steps -->
> [!TIP]
> **Your skin runs. These are your next steps.** Only this box is for you: it goes away when you publish.
>
> 1. **[Open your skin in the playground](https://dennis-otto.github.io/homedarts-for-autodarts/playground/index.html?repo={address})**, select *Show this skin*, change something, and copy the code before you close the page.
> 2. **[Open your file on GitHub](https://github.com/{address}/edit/main/dist/{repository}.js)**, put the code in place of the old one, and select *Commit changes*.
> 3. [Put it on your scoreboard](#install-it), as everybody else will.
> 4. [Change this page](https://github.com/{address}/edit/main/README.md): say below in a sentence what your skin looks like.
> 5. **[Publish it](https://github.com/{address}/actions/workflows/publish.yml)** with the button *Run workflow*. That takes new pictures as well: those below still show the skin that you began with.
>
> Each step in detail, and what else you can do: [the guide](https://github.com/Dennis-Otto/homedarts-skin-template#readme), also [in German](https://github.com/Dennis-Otto/homedarts-skin-template/blob/main/README.de.md).

<!-- end of next steps -->
A look for the scoreboard of [HomeDarts for Autodarts](https://github.com/Dennis-Otto/homedarts-for-autodarts) in Home Assistant.

![A 501 with {name}](pictures/501-tv.png)

**[Try it in your browser](https://dennis-otto.github.io/homedarts-for-autodarts/playground/index.html?repo={address})**, before you install anything.

![Cricket with {name}](pictures/cricket-tv.png)

![Killer with {name}](pictures/killer-tv.png)

## Install it

You need [HomeDarts for Autodarts](https://github.com/Dennis-Otto/homedarts-for-autodarts) 2.13 or newer.

[![Open your Home Assistant instance and show this skin in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner={owner}&repository={repository}&category=plugin)

1. Select the button above. Or open **Settings → Marketplace → Add from link** in Home Assistant, enter `https://github.com/{address}`, and choose *Dashboard* as its type. Home Assistant 2026.10 and older have no Marketplace yet: take the same steps in [HACS](https://hacs.xyz), under **⋮ → Custom repositories**.
2. Select **Install**, and reload the page when Home Assistant asks for it.
3. Open the editor of the scoreboard card, and choose **Look → {name}**.

Something is wrong? [Tell me about it](https://github.com/{address}/issues). With *Look: Standard*, the scoreboard is as before.

## Licence

[MIT-0](LICENSE). Made from the [template for skins](https://github.com/Dennis-Otto/homedarts-skin-template): make one of your own.
