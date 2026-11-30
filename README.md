# Hydrogen City XR

The regular city tour opens at the site root. To open the immersive controls, use the QR code or append `?xr=1` to the site address.

## Publish the update

Extract the ZIP and upload the dist folder at the root of the existing world_of_hydrogen repository. Commit to main. Its Publish Hydrogen City workflow deploys dist to GitHub Pages.

The QR code links to https://dharmarajanand.github.io/world_of_hydrogen/?xr=1 . The new modes become available there after deployment. Local desktop preview is available with node serve.cjs at http://localhost:4186/?xr=1 .

## Headset tour

Open the HTTPS XR link in a WebXR headset browser and choose Enter VR. The tour opens at the aerial overview, then visits twelve narrated stops. Look around freely. A controller trigger advances to the next stop. The tour exits after the final narration.

## Place the city on a table

Open the same HTTPS link in a browser that supports immersive AR and WebXR hit testing. Choose Place in AR, allow the requested device permissions, and aim at a flat surface. Tap when the ring appears. A tabletop city about one metre wide appears, with live traffic, trains, planes, and equipment. On devices with DOM overlay support, Move city places it again. Device and browser support determine which immersive modes are enabled.

The standard 3D controls remain available through Explore in 3D. AR placement and headset controls were exercised with simulated inputs. Physical tracking, device permissions, and headset performance require a compatible device.

## Sidebar and QR codes

AR, VR and 3D appear below the navigation controls. On desktop, AR shows the floor-placement QR code and VR shows the 360° tour QR code. Scan AR on a compatible phone, tap Place in AR and tap the ring on the floor. The VR link opens in the standard 3D city. Select VR in the sidebar to enter the 360° view. Drag to look around or select Next stop. On a compatible headset choose Enter VR.
In the 360 viewer choose Left / right eyes. Turn the phone or drag to aim. Hold the centre dot over a section number for five seconds to fly to its viewpoint and open its information. Immersive VR uses headset direction for selection.
Selecting VR checks for an available WebXR headset. If none is available, scan the QR code on a phone, or choose View here in 360° on the same device.
