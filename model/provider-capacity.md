# Provider capacity

[Back to the chapter](../README.md#the-model)

## Compute the bound over the real quota scopes

Find which enforced meter limits dispatch before adding a route or changing hosting.

- **Meter.** An enforced dimension and its scope, accounting rule and time window or occupancy rule.
- **Charge.** The amount a candidate consumes or reserves on an applicable meter at a particular event.
- **Headroom.** The remaining resource after applicable debits and replenishment at the authoritative meter.
- **Throttle observation.** Provider evidence of denied admission, joined to its attempt, time and disclosed scope.

For each ready request, identify the applicable meter scopes, including shared parent scopes. The dispatcher uses a projection of charges and headroom to pace submissions. The provider decides admission across its applicable checks. Keep the reservation, actual meter debit, and billing separately observable. A provider may reserve an output cap at admission, adjust the amount as work proceeds, and release unused capacity after completion. Raising that cap can block a request even if a shorter successful request would produce the same output.

### Convert quota and occupancy to runs per unit time

For meter and scope `s`, let `Qₛ` be an enforced quota rate and `Dₛ > 0` the estimated mean charged work per run at the same boundary. Then `minₛ(Qₛ / Dₛ)` bounds the sustained run rate under the measured mix and meter assumptions. A concurrency cap is an occupancy limit. Under steady flow and matched boundaries, use mean residence and arrivals to relate it to an offered rate. A feasible mean rate leaves open whether a burst fits the current window.

![Map all quota scopes, test headroom at dispatch, then update the provider-specific debit and billing records as the admitted attempt settles.](../assets/entry-replays/provider-capacity/01.gif)

<details>
<summary>Still frame</summary>

![Map all quota scopes, test headroom at dispatch, then update the provider-specific debit and billing records as the admitted attempt settles.](../assets/entry-replays/provider-capacity/01-still.png)

</details>

## Shared tokens and separate requests

Each run sends one call to route A and one to B. Each call charges 100 tokens to its identified token scope. Call meters are separate and each allows 8 calls/minute. Hold the request mix and charge fixed, and vary only the token scope.

| Token scopes | Token work at each enforced scope | Binding rate |
| --- | --- | --- |
| A and B each have 1,000 tokens/minute | 100 tokens per run in each scope | Calls bind at 8 runs/minute. |
| A and B share one 1,000-token/minute pool | 200 tokens per run in that scope | Tokens bind at 5 runs/minute. |

If a throttle arrives, use its reported timing when applicable and check current conditions before retrying. Treat unexplained throttling as evidence of denied admission, with the responsible meter unresolved. Compare controlled runs before inferring how cached or unsuccessful work is charged.

### Hosting decision

A new endpoint helps only if it changes the binding resource or work per run while meeting the same outcome target. Compare [demand per run](demand-per-run.md), [self-hosted serving capacity](self-hosted-capacity.md), and [verified goodput](latency-and-usage.md) for the same load and deadline.

**Next question.** Which controlled requests can distinguish an unknown shared token meter from a separate burst limit?

![With two independent 1,000-token scopes, each scope sees 100 tokens per run, and the independent call limit binds at eight. The shared scope sees 200 tokens per run and binds at five.](../assets/entry-replays/provider-capacity/02.gif)

<details>
<summary>Still frame</summary>

![With two independent 1,000-token scopes, each scope sees 100 tokens per run, and the independent call limit binds at eight. The shared scope sees 200 tokens per run and binds at five.](../assets/entry-replays/provider-capacity/02-still.png)

</details>

## References

- [Claude API rate limits](https://platform.claude.com/docs/en/api/rate-limits). Documents scoped request, input, output and burst accounting.
- [Amazon Bedrock token accounting](https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-token-burndown.html). Describes admission reservations, final debit, replenishment and billing.
- [RFC 6585 §4](https://www.rfc-editor.org/rfc/rfc6585.html#section-4). Defines the throttle response and optional retry delay, with counting and scope determined by the server.
- [Little, 1961](https://bpb-us-e1.wpmucdn.com/sites.mit.edu/dist/9/2055/files/2020/05/ContentServer.pdf). States the conditions for relating mean in-system population to flow rate and mean residence.
