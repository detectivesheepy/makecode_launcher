
namespace dsMenu {
    interface Game {
        name: string
        description: string
        icon: Image
    }

    //% blockNamespace="dsMenu"
    //% color="#3987B8"
    //% weight=100

    let games: Game[] = []
    let selected = 0
    let visible = false
    let menuSprite: Sprite = null
    let launchHandler: (gameId: number) => void = null

    const SCREEN_WIDTH = 160
    const SCREEN_HEIGHT = 120

    function wrap(index: number): number {
        if (games.length == 0) return 0
        return (index + games.length) % games.length
    }

    function drawMenu() {
        if (!visible || !menuSprite) return

        let screen = image.create(SCREEN_WIDTH, SCREEN_HEIGHT)

        // DS-inspired background
        screen.fill(9)

        // Top information panel
        screen.fillRect(3, 3, 154, 49, 1)
        screen.drawRect(3, 3, 154, 49, 8)

        screen.print("GAME SELECT", 7, 7, 8)

        if (games.length > 0) {
            let current = games[selected]

            // Selected game icon
            screen.fillRect(8, 19, 34, 29, 9)
            screen.drawRect(8, 19, 34, 29, 8)
            screen.drawImage(current.icon, 13, 22)

            // Game information
            screen.print(current.name.substr(0, 18), 48, 20, 15)
            screen.print(current.description.substr(0, 20), 48, 32, 15)

            screen.print(
                "GAME " + (selected + 1) + "/" + games.length,
                48, 42, 8
            )
        } else {
            screen.print("NO GAMES ADDED", 37, 30, 2)
        }

        // Bottom carousel panel
        screen.fillRect(3, 55, 154, 62, 1)
        screen.drawRect(3, 55, 154, 62, 8)

        if (games.length > 0) {
            // Previous game
            if (games.length > 1) {
                let previous = games[wrap(selected - 1)]
                screen.drawRect(10, 65, 32, 32, 8)
                screen.drawImage(previous.icon, 14, 69)
                screen.print(
                    previous.name.substr(0, 6),
                    12, 99, 15
                )
            }

            // Selected game
            screen.fillRect(63, 61, 34, 40, 8)
            screen.drawRect(63, 61, 34, 40, 15)
            screen.drawImage(games[selected].icon, 68, 67)
            screen.print("SELECTED", 63, 91, 1)

            // Next game
            if (games.length > 1) {
                let next = games[wrap(selected + 1)]
                screen.drawRect(116, 65, 32, 32, 8)
                screen.drawImage(next.icon, 120, 69)
                screen.print(
                    next.name.substr(0, 6),
                    118, 99, 15
                )
            }

            screen.print("<", 48, 78, 15)
            screen.print(">", 105, 78, 15)
        }

        screen.print("A: OPEN", 7, 107, 15)
        screen.print("B: CLOSE", 105, 107, 15)

        menuSprite.setImage(screen)
    }

    function moveSelection(amount: number) {
        if (!visible || games.length < 2) return

        selected = wrap(selected + amount)
        drawMenu()
    }

    //% block="add game tile name $name description $description icon $icon"
    //% name.defl="My Game"
    //% description.defl="A cool game"
    //% icon.shadow="screen_image_picker"
    //% group="Games"
    //% weight=100
    export function addGameTile(
        name: string,
        description: string,
        icon: Image
    ): number {
        games.push({
            name: name,
            description: description,
            icon: icon
        })

        return games.length - 1
    }

    //% block="set description of game $gameId to $description"
    //% gameId.defl=0
    //% description.defl="A cool game"
    //% group="Games"
    //% weight=90
    export function setGameDescription(
        gameId: number,
        description: string
    ) {
        if (gameId >= 0 && gameId < games.length) {
            games[gameId].description = description
            drawMenu()
        }
    }

    //% block="show DS game menu"
    //% group="Menu"
    //% weight=100
    export function showMenu() {
        if (games.length == 0) return

        if (!menuSprite) {
            menuSprite = sprites.create(
                image.create(SCREEN_WIDTH, SCREEN_HEIGHT),
                SpriteKind.create()
            )

            menuSprite.setFlag(SpriteFlag.Ghost, true)
            menuSprite.setFlag(SpriteFlag.RelativeToCamera, true)
            menuSprite.setPosition(80, 60)
            menuSprite.z = 1000
        }

        selected = 0
        visible = true
        drawMenu()
    }

    //% block="hide DS game menu"
    //% group="Menu"
    //% weight=90
    export function hideMenu() {
        visible = false

        if (menuSprite) {
            menuSprite.destroy()
            menuSprite = null
        }
    }

    //% block="on game launched"
    //% draggableParameters
    //% group="Events"
    //% weight=100
    export function onGameLaunched(
        handler: (gameId: number) => void
    ) {
        launchHandler = handler
    }

    //% block="currently selected game ID"
    //% group="Games"
    //% weight=80
    export function selectedGameId(): number {
        return selected
    }

    // Navigation
    controller.left.onEvent(
        ControllerButtonEvent.Pressed,
        function () {
            moveSelection(-1)
        }
    )

    controller.right.onEvent(
        ControllerButtonEvent.Pressed,
        function () {
            moveSelection(1)
        }
    )

    // Launch game
    controller.A.onEvent(
        ControllerButtonEvent.Pressed,
        function () {
            if (!visible || games.length == 0) return

            let chosen = selected
            hideMenu()

            if (launchHandler) {
                launchHandler(chosen)
            }
        }
    )

    // Close menu
    controller.B.onEvent(
        ControllerButtonEvent.Pressed,
        function () {
            if (visible) hideMenu()
        }
    )
}
