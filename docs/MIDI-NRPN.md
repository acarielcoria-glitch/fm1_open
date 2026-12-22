# MIDI NRPN control for FM1 Open

This branch adds deferred NRPN handling to the device MIDI input path. It edits the
currently selected DX7 voice on every non-Off track whose configured MIDI input
channel matches the incoming channel. NRPN messages are queued by the MIDI routing
callback and applied later by the control task; the receive callback never edits
synthesizer state directly.

## Message sequence

Send on the MIDI channel assigned to the target track:

1. CC 99 = parameter number MSB (0).
2. CC 98 = parameter number LSB (0–148).
3. CC 6 = value MSB (0–127).
4. Optional CC 38 = value LSB (0–127) for a 14-bit value.

The 7-bit value is scaled to the valid range of the selected DX7 parameter. For
14-bit input, CC 6 applies the coarse value immediately and CC 38 refines it.
Selecting an RPN with CC 101/100 cancels NRPN selection on that channel.

## NRPN parameter numbers

The DX7 patch layout follows the 156-byte expanded patch used by FM1 Open. Each
operator has 21 editable values. Operator 1 begins at 105 and operator 6 at 0:

| NRPN | Parameter |
|---:|---|
| 0–125 | Operator parameters: six blocks of 21, ordered operator 6 through operator 1 |
| 126–129 | Pitch envelope rates 1–4 |
| 130–133 | Pitch envelope levels 1–4 |
| 134 | Algorithm |
| 135 | Feedback |
| 136 | Oscillator sync |
| 137 | LFO speed |
| 138 | LFO delay |
| 139 | LFO pitch modulation depth |
| 140 | LFO amplitude modulation depth |
| 141 | LFO sync |
| 142 | LFO waveform |
| 143 | LFO pitch modulation sensitivity |
| 144 | Transpose |
| 145–148 | FM1 Open extended ADSR: attack, decay, sustain, release (0–100) |

Within each 21-value operator block, offsets are: rates 1–4 (0–3), levels 1–4
(4–7), breakpoint (8), left/right scaling depth (9–10), left/right scaling curve
(11–12), rate scaling (13), amplitude sensitivity (14), key velocity sensitivity
(15), output level (16), oscillator mode (17), coarse ratio (18), fine ratio (19),
and detune (20).

For operator blocks, NRPN = (6 - operator_number) * 21 + parameter_offset.
For example, operator 1 output level is NRPN 121; operator 6 detune is NRPN 20.

## Current scope and limitations

- NRPN 0–148 controls DX7 patch and FM1 Open ADSR parameters.
- The incoming channel must match the track's configured MIDI input channel.
- Tracks in the Off role are ignored; non-DX7 tracks are ignored.
- The current implementation does not yet provide MIDI Learn, configurable
  arbitrary CC assignments, a piano-roll redesign, or a complete firmware package.
- Build and hardware validation are still required before flashing a device.
